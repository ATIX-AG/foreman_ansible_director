import React, { ReactElement } from 'react';
import { usePermissions } from 'foremanReact/common/hooks/Permissions/permissionHooks';
import {
  AnsibleVariableDataType,
} from '../../../../../../../types/AnsibleVariableTypes';
import { ValueCard } from './ValueCard';
import { ContentResolutionNode } from '../../../../../../../types/AnsibleContentAssignmentTypes';
import { useAdContext } from '../../../../../../../helpers/adContext';
import { AdPermissions } from '../../../../../../../constants/foremanAnsibleDirectorPermissions';

interface ValueCardWrapperPropsForVariable {
  variant: 'variable';
  crn?: never;
}

interface ValueCardWrapperPropsForBinding {
  variant: 'binding';
  crn: ContentResolutionNode;
}

interface BaseProps {
  isTargetNode: boolean;
  draftType: AnsibleVariableDataType;
  draftValue: string;
  onDraftTypeChange: (type: AnsibleVariableDataType) => void;
  onDraftValueChange: (value: string) => void;
}

type ValueCardWrapperProps = BaseProps & (ValueCardWrapperPropsForVariable | ValueCardWrapperPropsForBinding);

export const ValueCardWrapper = ({
  variant,
  crn,
  isTargetNode,
  draftType,
  draftValue,
  onDraftTypeChange,
  onDraftValueChange,
}: ValueCardWrapperProps): ReactElement => {

  const ctx = useAdContext();

  const userCanEditVariables = usePermissions([AdPermissions.ansibleVariables.edit]);
  const userCanEditBindings = usePermissions([AdPermissions.ansibleVariableBindings.edit]);

  const formattedValueCard = (): ReactElement => {
    if (variant === 'variable') {
      return (
        <ValueCard
          onItemTypeChange={onDraftTypeChange}
          onItemValueChange={onDraftValueChange}
          variant={'variable'}
          itemType={draftType}
          itemValue={draftValue}
          valueTransformer={'static'}
          valueQuery={'local'}
          isDisabled={!userCanEditVariables || !isTargetNode && !ctx.settings.ansible_director_vars_cross_node_editing}
        />
      );
    }
    else {
      return (
        <ValueCard
          onItemTypeChange={onDraftTypeChange}
          onItemValueChange={onDraftValueChange}
          variant={'binding'}
          itemType={draftType}
          itemValue={draftValue}
          valueTransformer={'static'}
          valueQuery={'local'}
          crn={crn}
          isDisabled={!userCanEditBindings || !isTargetNode && !ctx.settings.ansible_director_vars_cross_node_editing}
        />
      );
    }
  };

  return formattedValueCard();

};
