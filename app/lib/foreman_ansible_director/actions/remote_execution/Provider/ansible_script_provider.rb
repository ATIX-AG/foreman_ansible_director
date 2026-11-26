# frozen_string_literal: true

if defined? ForemanRemoteExecution
  module ForemanAnsibleDirector
    module Actions
      module RemoteExecution
        module Provider
          class AnsibleScriptProvider < RemoteExecutionProvider
            class << self
              def humanized_name
                'ansible-playbook via AnsibleDirector'
              end

              def provider_input_namespace
                :ansible
              end

              def proxy_command_options(template_invocation, host)
                inventory, options = ForemanAnsibleDirector::Generators::InventoryGenerator.generate(
                  host: host,
                  host_address: find_ip_or_hostname(host),
                  template_invocation: template_invocation
                )
                begin
                  environment = host&.ansible_lifecycle_environment&.execution_environment ||
                                default_execution_environment(host)
                  unless environment
                    raise "No Execution Environment found.
                    You must either assign your host #{host.name} to an Ansible environment or configure a default
                      Execution Environment through the 'ansible_director_default_ee_name' parameter."
                  end
                end

                # As the templates currently do not have an execution environment input, this suffices
                super(template_invocation, host).merge(
                  inventory: inventory,
                  options: options,
                  execution_environment: environment.registry_url!
                )
              end

              def supports_effective_user?
                true
              end

              def proxy_feature
                'Ansible_Director'
              end

              def proxy_operation_name
                'meta'
              end

              def proxy_action_class
                'Proxy::AnsibleDirector::Actions::Meta::RunAnsibleScript'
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
