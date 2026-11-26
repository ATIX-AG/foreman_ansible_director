# frozen_string_literal: true

if defined? ForemanRemoteExecution
  module ForemanAnsibleDirector
    module Actions
      module RemoteExecution
        module Provider
          class AnsibleNavigatorProvider < RemoteExecutionProvider
            class << self
              def humanized_name
                'ansible-navigator via AnsibleDirector'
              end

              def provider_input_namespace
                :ansible
              end

              def proxy_command_options(template_invocation, host)
                ::ForemanAnsibleDirector::RequestCtx::RequestContext.with_context(
                  ::ForemanAnsibleDirector::RequestCtx::RequestContext.new(template_invocation.run_host_job_task_id)
                ) do
                  content_source, = ::ForemanAnsibleDirector::AssignmentService.content_source_for host

                  unless content_source
                    raise format('Host %<host_name>s is not in any lifecycle environment',
                      { host_name: host.name })
                  end

                  execution_environment = content_source.cs_execution_environment ||
                                          default_execution_environment(host)

                  unless execution_environment
                    raise "No Execution Environment found.
                    You must either assign your host #{host.name} to an Ansible environment or configure a default
                      Execution Environment through the 'ansible_director_default_ee_name' parameter."
                  end

                  pull_url = execution_environment.registry_url!

                  _, resolved_assignments, = ::ForemanAnsibleDirector::AssignmentService.assignments_for(
                    target: host,
                    resolve: true
                  )

                  _, resolved_variables, = ::ForemanAnsibleDirector::VariableService.variables_for(
                    target: host,
                    resolve: true
                  )

                  if resolved_assignments.empty?
                    raise ForemanTasks::Task::TaskCancelledException,
                      "Configuration job cancelled, as no applicable roles were found for #{host.name}."
                  end

                  playbook = ForemanAnsibleDirector::Generators::PlaybookGenerator.generate(
                    resolved_host_content: resolved_assignments
                  )
                  inventory, options = ForemanAnsibleDirector::Generators::InventoryGenerator.generate(
                    host: host,
                    host_address: find_ip_or_hostname(host),
                    template_invocation: template_invocation
                  )

                  content = ForemanAnsibleDirector::Generators::ContentGenerator.generate(
                    host: host,
                    resolved_host_content: resolved_assignments
                  )
                  variable_files = ForemanAnsibleDirector::Generators::VariableGenerator.generate(
                    resolved_host_variables: resolved_variables
                  )

                  super(template_invocation, host).merge(
                    inventory: inventory,
                    playbook: playbook,
                    content: content,
                    options: options,
                    variable_files: variable_files,
                    execution_environment: {
                      pull_url: pull_url,
                      ansible_core_version: execution_environment.ansible_version,
                    }
                  )
                end
              end

              def supports_effective_user?
                true
              end

              # Atm, the smart proxy does not do granular features, so the required feature is "Ansible_Director".
              # In the future, this can be deleted to use the actual "AnsibleNavigator" and "AnsibleBuilder" features.
              def proxy_feature
                'Ansible_Director'
              end

              def proxy_operation_name
                'meta'
              end

              def proxy_action_class
                'Proxy::AnsibleDirector::Actions::Meta::RunPlaybook'
              end

              def required_proxy_selector_for(_template)
                ::ForemanAnsibleDirector::AnsibleDirectorRunProxySelector.new
              end

              def default_execution_environment(host)
                default_ee_name = host&.host_param('ansible_director_default_ee_name')
                return nil unless default_ee_name
                ::ForemanAnsibleDirector::ExecutionEnvironment.find_by(
                  name: default_ee_name,
                  organization_id: host.organization_id
                )
              end
            end
          end
        end
      end
    end
  end
end
