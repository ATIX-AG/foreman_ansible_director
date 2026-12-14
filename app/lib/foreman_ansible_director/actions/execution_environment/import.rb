# frozen_string_literal: true

module ForemanAnsibleDirector
  module Actions
    module ExecutionEnvironment
      class Import < ::ForemanAnsibleDirector::Actions::Base::AnsibleDirectorAction
        execution_plan_hooks.use :update_failed, on: :stopped
        execution_plan_hooks.use :update_success, on: :success

        input_format do
          param :execution_environment_id
          param :root_repository, Hash, required: true
        end

        def plan(args)
          execution_environment_id = args[:execution_environment_id]
          root_repository = args[:root_repository]

          sequence do
            plan_action(::Actions::Katello::Repository::CreateRoot, root_repository)

            katello_action_wrapper = plan_action(
              ::ForemanAnsibleDirector::Actions::ExecutionEnvironment::ImportExecutionEnvironment,
              execution_environment_id: execution_environment_id,
              root_repository_name: root_repository.name
            )

            plan_self(
              execution_environment_id: execution_environment_id,
              katello_action_wrapper: katello_action_wrapper.output,
              root_repository_name: root_repository.name,
              root_repository_include_tags: root_repository.include_tags
            )
          end
        end

        def finalize
          katello_action_wrapper_output = input[:katello_action_wrapper]
          root_repository_name = input[:root_repository_name]
          root_repository_include_tags = input[:root_repository_include_tags]
          ee_id = input[:execution_environment_id]

          env = ::ForemanAnsibleDirector::ExecutionEnvironment.find_by!(id: ee_id)
          root_repository = ::Katello::RootRepository.find_by!(name: root_repository_name)

          unless katello_action_wrapper_output[:success_count] == katello_action_wrapper_output[:total_count]
            raise "Foreman failed to download the container image from #{env.container_image_url}.
                    Check the logs of the subtask for more details."
          end

          container_repository = root_repository.repositories.first
          unless container_repository
            raise "Unexpected repository count. Please delete #{root_repository.name} and try again."
          end

          planned_tags_count = container_repository
                               .docker_tags
                               .where(name: root_repository_include_tags)
                               .size
          unless planned_tags_count == 1
            raise "Foreman did not find the container image \"#{env.container_image_url}\".
                      Ensure the repository and tag are correct."
          end
          nil
        end

        def update_success(execution_plan)
          ee_id = execution_plan.entry_action.input[:execution_environment_id]
          ee = ::ForemanAnsibleDirector::ExecutionEnvironment.find_by!(id: ee_id)
          ee.update!(
            status: 'success'
          )
        end

        def update_failed(execution_plan)
          # If an error happened during planning, this was, as of now, caused by an invalid content credential.
          # This is handled in the service.
          return if !execution_plan.failure? || execution_plan.error_in_plan?
          ee_id = execution_plan.entry_action.input[:execution_environment_id]
          ee = ::ForemanAnsibleDirector::ExecutionEnvironment.find_by!(id: ee_id)
          ee.update!(
            status: 'failed'
          )
        end

        def rescue_strategy_for_self
          Dynflow::Action::Rescue::Skip
        end
      end
    end
  end
end
