# frozen_string_literal: true

module ForemanAnsibleDirector
  module Constants
    PLUGIN_NAME = 'foreman_ansible_director'
    PLUGIN_VERSION = '0.7.0'

    DEFAULT_GALAXY_URL = 'https://galaxy.ansible.com/'
    DEFAULT_ANSIBLE_VERSION = '2.19.3'
    DEFAULT_CONTAINER_IMAGE_URL = 'quay.io/fedora/fedora:44'

    PULP_OBJECT_LABELS = {
      katello_orphan_cleanup: 'false',
      creator: ::ForemanAnsibleDirector::Constants::PLUGIN_NAME,
      creator_version: ::ForemanAnsibleDirector::Constants::PLUGIN_VERSION,
    }.freeze

    EE_STAGING_PRODUCT_NAME = 'internal_ad_execution_environment'
    EE_IMAGE_BASENAME = 'ad_execution_environment'

    EE_SSH_KEY_MOUNT_BASEPATH = '/runner/.ssh'

    ANSIBLE_VERSIONS = %w[
      v10.0.0
      v10.0.1
      v10.1.0
      v10.2.0
      v10.3.0
      v10.4.0
      v10.5.0
      v10.6.0
      v10.7.0
      v11.0.0
      v11.1.0
      v11.2.0
      v11.3.0
      v11.4.0
      v11.5.0
    ].freeze
  end
end
