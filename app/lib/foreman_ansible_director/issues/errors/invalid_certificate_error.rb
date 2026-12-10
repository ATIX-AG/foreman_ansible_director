# frozen_string_literal: true

module ForemanAnsibleDirector
  module Issues
    module Errors
      class InvalidCertificateError < BaseError
        def initialize(exception_message:,
                       execution_environment_name:,
                       cc_ca_name:,
                       cc_cert_name:,
                       cc_key_name:)
          @exception_message = exception_message
          @execution_environment_name = execution_environment_name
          @cc_ca_name = cc_ca_name
          @cc_cert_name = cc_cert_name
          @cc_key_name = cc_key_name
          super
        end

        def title
          _('Invalid certificate')
        end

        def message
          <<~MESSAGE
            Foreman failed to import the Execution Environment "#{@execution_environment_name}"
            due to an invalid SSL certificate:
            ---
            #{@exception_message}
            ---
            Verify the content of the following content credentials:
            #{[@cc_ca_name, @cc_cert_name, @cc_key_name].map do |cc|
                next if cc.nil?
                <<~REFERENCE
                  - "#{cc}"
                REFERENCE
              end.join("\n")
            }
          MESSAGE
        end
      end
    end
  end
end
