import React from 'react';
import { useUrlParams } from 'foremanReact/components/PF4/TableIndexPage/Table/TableHooks';
import ExecutionEnvGridWrapper from './components/ExecutionEnvGridWrapper';

const AnsibleExecutionEnvPage: React.FC = () => {
  const { searchParam } = useUrlParams();
  return (
    <ExecutionEnvGridWrapper initialSearch={searchParam} />
  );
};

export default AnsibleExecutionEnvPage;
