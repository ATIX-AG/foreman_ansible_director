# frozen_string_literal: true

module ForemanAnsibleDirector
  module Actions
    module ExecutionEnvironment
      class ImportExecutionEnvironment < ::ForemanAnsibleDirector::Actions::Base::AnsibleDirectorAction
        include Dynflow::Action::V2::WithSubPlans

        input_format do
          param :execution_environment_id
          param :root_repository_name, String, required: true
        end

        def plan(args)
          execution_environment_id = args[:execution_environment_id]
          root_repository_name = args[:root_repository_name]

          plan_self(
            repository_name: root_repository_name,
            execution_environment_id: execution_environment_id
          )
        end

        def create_sub_plans
          root_repository = ::Katello::RootRepository.find_by!(name: input[:repository_name])

          if (repositories = root_repository.repositories).length != 1
            raise "Unexpected repository count. Please delete #{root_repository.name} and try again."
          end

          trigger(::Actions::Katello::Repository::Sync, repositories.first)
        end

        def total_count
          1
        end

        # I am overloading this method because the original method is responsible for aborting the action if a sub-plan
        # failed. In this case, I want the error handling to be done by the triggering action.
        def check_for_errors!
        end
      end
    end
  end
end
