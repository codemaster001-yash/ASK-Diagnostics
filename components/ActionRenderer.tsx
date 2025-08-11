import React from 'react';
import type { GeminiAction } from '../types';
import QuestionAction from './QuestionAction';
import TestAction from './TestAction';

interface ActionRendererProps {
  action: GeminiAction;
  onSubmit: (userInput: string) => void;
  disabled: boolean;
}

const ActionRenderer: React.FC<ActionRendererProps> = ({ action, onSubmit, disabled }) => {
  const renderAction = () => {
    switch (action.type) {
      case 'question':
        return <QuestionAction action={action} onSubmit={onSubmit} disabled={disabled} />;
      case 'test':
        return <TestAction action={action} onSubmit={onSubmit} disabled={disabled} />;
      case 'information':
         return (
             <div className="bg-gray-700/50 p-4 rounded-lg border border-gray-600">
                <p className="font-semibold text-lg text-yellow-300 mb-2">Information</p>
                <p className="text-gray-300">{action.label}</p>
            </div>
         );
      case 'conclusion':
        return (
          <div className="bg-green-900/50 p-5 rounded-lg border border-green-700">
            <h5 className="text-lg font-semibold text-green-300 mb-2">Diagnosis Complete</h5>
            <p className="text-gray-200 whitespace-pre-wrap">{action.label}</p>
          </div>
        );
      default:
        return (
            <div className="text-red-400">
                Error: Unknown action type "{(action as any).type}"
            </div>
        );
    }
  };

  return <div className="animate-fade-in-up">{renderAction()}</div>;
};

export default ActionRenderer;