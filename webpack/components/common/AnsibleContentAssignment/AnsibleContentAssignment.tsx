import React, { ReactElement, useContext } from 'react';
import { foremanUrl } from 'foremanReact/common/helpers';
import { translate as _ } from 'foremanReact/common/I18n';

import {
  Button,
  Flex,
  FlexItem,
  Level,
  LevelItem,
  SearchInput,
  Tab,
  Tabs,
  TextContent,
  Text,
  TextVariants,
  Toolbar,
  ToolbarContent,
  ToolbarItem,
  EmptyState,
  EmptyStateHeader,
  EmptyStateIcon,
  Bullseye,
  EmptyStateFooter,
  EmptyStateActions,
} from '@patternfly/react-core';

import ClusterIcon from '@patternfly/react-icons/dist/esm/icons/cluster-icon';
import ObjectGroupIcon from '@patternfly/react-icons/dist/esm/icons/object-group-icon';
import ExternalLinkSquareAltIcon from '@patternfly/react-icons/dist/esm/icons/external-link-square-alt-icon';
import ResourcesEmptyIcon from '@patternfly/react-icons/dist/esm/icons/resources-empty-icon';

import { AdPermissions } from '../../../constants/foremanAnsibleDirectorPermissions';

import { ContentAssignmentTable } from './components/ContentAssignmentTable';
import {
  AnsibleContentAssignment,
  ContentResolutionNode,
  ContentResolutionNodeType,
  ResolvedAssignment,
} from '../../../types/AnsibleContentAssignmentTypes';
import { HierarchyLevelSelector } from './components/HierarchyLevelSelector';
import { AlertModal } from '../AlertModal';
import { assignmentFqrn, crnTypeUiString } from './helpers';
import { AssignmentSelectorWrapper } from './components/AssignmentSelectorWrapper';
import { ResolutionWarning } from '../../../types/issues/warnings';
import { Permitted } from '../Permitted';
import { AssignmentContext } from './AssignmentContext';
import { VariableTableWrapper } from './components/Variables/VariableTableWrapper';
import { VariableContextWrapper } from './components/Variables/VariableContext';
import { ConfirmationModal } from '../../../helpers/components/ConfirmationModal';
import { PermittedButton } from '../PermittedButton';

interface AnsibleContentAssignmentCompProps {
  crnId: number;
  crnType: ContentResolutionNodeType;
  crnName: string;
  csId: number;
  hierarchy: ContentResolutionNode[];
  assignments: ResolvedAssignment<AnsibleContentAssignment>[];
  resolutionWarnings: ResolutionWarning[];
}

export const hierarchyIconMap: Record<ContentResolutionNodeType, ReactElement> = {
  Host: <ClusterIcon />,
  Hostgroup: <ObjectGroupIcon />,
};

interface ConfirmableAction {
  title: string;
  body: string;
  onConfirm: () => void;
  onAbort: () => void;
}

export const AnsibleContentAssignmentComp = ({
  crnId,
  crnType,
  crnName,
  csId,
  hierarchy,
  assignments,
  resolutionWarnings,
}: AnsibleContentAssignmentCompProps): ReactElement | null => {
  const [
    selectedAlert,
    setSelectedAlert,
  ] = React.useState<ResolutionWarning | null>(null);

  const [isAssignmentModalOpen, setIsAssignmentModalOpen] = React.useState<
    boolean
  >(false);
  const [activeTabKey, setActiveTabKey] = React.useState<number>(0);

  const [fqrnFilter, setFqrnFilter] = React.useState<string>('');

  const [deletionPendingConfirmation, setDeletionPendingConfirmation] = React.useState<ConfirmableAction | null>(null);

  const assignmentCtx = useContext(AssignmentContext);

  if (assignmentCtx === null) {
    return null;
  }

  const [selectedHierarchyNode, setSelectedHierarchyNode] = React.useState<
    ContentResolutionNode
  >({
    type: crnType,
    id: crnId,
    name: crnName,
  });

  const filteredAssignments = (): ResolvedAssignment<
    AnsibleContentAssignment
  >[] => {
    const endIndex = hierarchy.findIndex(
      node =>
        node.type === selectedHierarchyNode.type &&
        node.id === selectedHierarchyNode.id
    );

    const relevantNodes = hierarchy.slice(0, endIndex + 1);

    let filtered: Array<ResolvedAssignment<AnsibleContentAssignment>> = [];

    relevantNodes.forEach(hierarchyNode => {
      filtered = [
        ...assignments.filter(
          assignment =>
            assignment.consumable_type === hierarchyNode.type &&
            assignment.consumable_id === hierarchyNode.id
        ),
        ...filtered,
      ].filter(assignment =>
        assignmentFqrn(assignment).includes(fqrnFilter.toLowerCase()));
    });

    return filtered;
  };

  const mainContent = (): ReactElement => {
    const filtered = filteredAssignments();

    if (filtered.length > 0) {
      return (
        <ContentAssignmentTable
          crnType={crnType}
          crnId={crnId}
          assignments={filteredAssignments()}
          hierarchyIconMap={hierarchyIconMap}
          hierarchy={hierarchy}
          onBadAssignmentClick={assignment => {
            const warning = resolutionWarnings.find(
              w => w.assignment_id === assignment.id
            );
            setSelectedAlert(warning === undefined ? null : warning);
          }}
          onAssignmentRemove={assignment => setDeletionPendingConfirmation(
            {
              title: _(`Unassign ${assignmentFqrn(assignment)}?`),
              body: _(`This action unassigns ${assignmentFqrn(assignment)} from ${crnTypeUiString[crnType]} '${crnName}'. Ansible will not execute this role. Variable bindings remain created but are ineffective.`),
              onAbort: () => setDeletionPendingConfirmation(null),
              onConfirm: async () => {
                await assignmentCtx.handleAssignmentDestroy(assignment);
                assignmentCtx.dataInterface === 'api'
                  ? assignmentCtx.refreshAssignments()
                  : setIsAssignmentModalOpen(false);
              },
            }
          )}
        />
      );
    }
    return (
      <Bullseye>
        <EmptyState>
          <EmptyStateHeader
            titleText={
              assignments.length > 0
                ? _(
                  'No content found for these filters. Clear all filters and try again.'
                )
                : _(`No content assigned to this ${crnType}.`)
            }
            headingLevel="h1"
            icon={<EmptyStateIcon icon={ResourcesEmptyIcon} />}
          />
          {assignments.length > 0 ? (
            <EmptyStateFooter>
              <EmptyStateActions>
                <Button
                  variant="link"
                  onClick={() => {
                    setSelectedHierarchyNode({
                      type: crnType,
                      id: crnId,
                      name: crnName,
                    });
                    setFqrnFilter('');
                  }}
                >
                  {_('Clear all filters')}
                </Button>
              </EmptyStateActions>
            </EmptyStateFooter>
          ) : null}
        </EmptyState>
      </Bullseye>
    );
  };

  return (
    <>
      <Tabs
        activeKey={activeTabKey}
        onSelect={(_event, eventKey) => setActiveTabKey(eventKey as number)}
        isBox
        isFilled
      >
        <Tab title={_('Ansible content')} eventKey={0}>
          <Permitted
            requiredPermissions={[
              AdPermissions.assignments.view,
            ]}
          >
            <div style={{ padding: '16px' }}>
              <Flex direction={{ default: 'column' }}>
                <FlexItem>
                  <Level>
                    <LevelItem>
                      <>
                        <TextContent
                          style={{
                            display: 'inline-block',
                          }}
                        >
                          <Text component={TextVariants.h3} style={{}}>
                            {_('Content source:')}
                          </Text>
                        </TextContent>
                        <Button
                          variant="link"
                          icon={<ExternalLinkSquareAltIcon />}
                          iconPosition="end"
                          onClick={() => {
                            window.open(foremanUrl('/ansible/environments'));
                          }}
                        >
                          {_('Lifecycle Environment')}
                        </Button>
                      </>
                    </LevelItem>
                    <LevelItem>
                      <>
                        <TextContent
                          style={{
                            display: 'inline-block',
                            paddingRight: '16px',
                          }}
                        >
                          <Text component={TextVariants.h3}>
                            {_('Inheritance hierarchy:')}
                          </Text>
                        </TextContent>
                        <HierarchyLevelSelector
                          hierarchy={hierarchy}
                          hierarchyIconMap={hierarchyIconMap}
                          onSelect={crn => setSelectedHierarchyNode(crn)}
                          selected={selectedHierarchyNode}
                        />
                      </>
                    </LevelItem>
                    <LevelItem>
                      <Toolbar>
                        <ToolbarContent>
                          <ToolbarItem>
                            <SearchInput
                              style={{ width: '20vw' }}
                              placeholder={_('Filter by name')}
                              value={fqrnFilter}
                              onChange={(_event, value) => setFqrnFilter(value)}
                            />
                          </ToolbarItem>
                          <ToolbarItem variant="separator" />
                          <ToolbarItem>
                            <PermittedButton
                              requiredPermissions={[
                                AdPermissions.ansibleContent.view,
                                AdPermissions.assignments.create,
                              ]}
                              variant="primary"
                              onClick={() => setIsAssignmentModalOpen(true)}
                            >
                              {_('Assign content')}
                            </PermittedButton>
                          </ToolbarItem>
                        </ToolbarContent>
                      </Toolbar>
                    </LevelItem>
                  </Level>
                </FlexItem>
                <FlexItem>{mainContent()}</FlexItem>
              </Flex>
              {selectedAlert !== null && (
                <AlertModal
                  variant="warning"
                  isOpen
                  onClose={() => setSelectedAlert(null)}
                  title={selectedAlert.title}
                  message={selectedAlert.message}
                />
              )}
              {isAssignmentModalOpen && (
                <AssignmentSelectorWrapper
                  crnType={crnType}
                  csId={csId}
                  onClose={() => setIsAssignmentModalOpen(false)}
                  onAbort={() => setIsAssignmentModalOpen(false)}
                  onSuccess={assignmentCtx.dataInterface === 'api' ? () => {
                    assignmentCtx.refreshAssignments();
                    setIsAssignmentModalOpen(false);
                  } : () => {
                    setIsAssignmentModalOpen(false);
                  }}
                />
              )}
            </div>
          </Permitted>
        </Tab>
        <Tab title={_('Ansible variables')} eventKey={1}>
          <Permitted requiredPermissions={[AdPermissions.ansibleVariables.view]}>
            <VariableContextWrapper
              dataInterface={assignmentCtx.dataInterface}
              crnId={assignmentCtx.crnId}
              crnType={assignmentCtx.crnType}
            >
              <VariableTableWrapper />
            </VariableContextWrapper>
          </Permitted>
        </Tab>
      </Tabs>
      {
        deletionPendingConfirmation !== null && (
          <ConfirmationModal
            isConfirmationModalOpen
            title={deletionPendingConfirmation.title}
            body={deletionPendingConfirmation.body}
            onConfirm={deletionPendingConfirmation.onConfirm}
            onAbort={deletionPendingConfirmation.onAbort}
          />
        )
      }
    </>
  );
};
