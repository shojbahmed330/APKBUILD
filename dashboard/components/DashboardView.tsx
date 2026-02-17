
import React from 'react';
import { AppMode, BuildStep, ProjectConfig, WorkspaceType } from '../types';
import PreviewLayout from './PreviewLayout';
import EditorLayout from './EditorLayout';
import AppConfigView from './AppConfigView';

interface DashboardViewProps {
  mode: AppMode;
  setMode: (m: AppMode) => void;
  messages: any[];
  input: string;
  setInput: (s: string) => void;
  isGenerating: boolean;
  projectFiles: Record<string, string>;
  setProjectFiles: (files: any) => void;
  workspace: WorkspaceType;
  setWorkspace: (w: WorkspaceType) => void;
  selectedFile: string;
  setSelectedFile: (file: string) => void;
  buildStatus: { status: string; message: string; apkUrl?: string; webUrl?: string; runUrl?: string };
  setBuildStatus: (s: any) => void;
  buildSteps: BuildStep[];
  mobileTab: 'chat' | 'preview';
  setMobileTab: (t: 'chat' | 'preview') => void;
  handleSend: () => void;
  handleBuildAPK: () => void;
  handleSecureDownload: () => void;
  isDownloading: boolean;
  selectedImage: any;
  setSelectedImage: (img: any) => void;
  handleImageSelect: (file: File) => void;
  projectConfig: ProjectConfig;
  setProjectConfig: (config: ProjectConfig) => void;
  projectId?: string | null;
  history: any[];
  isHistoryLoading: boolean;
  showHistory: boolean;
  setShowHistory: (b: boolean) => void;
  handleRollback: (files: Record<string, string>, message: string) => void;
  previewOverride: Record<string, string> | null;
  setPreviewOverride: (files: Record<string, string> | null) => void;
  runtimeError: any;
  handleAutoFix: () => void;
  // File management
  openTabs: string[];
  openFile: (path: string) => void;
  closeFile: (path: string) => void;
  addFile: (path: string) => void;
  deleteFile: (path: string) => void;
  renameFile: (old: string, next: string) => void;
  lastThought?: string;
  refreshHistory: () => void;
  handleDeleteSnapshot: (id: string) => void;
}

const DashboardView: React.FC<DashboardViewProps> = (props) => {
  if (props.mode === AppMode.PREVIEW) {
    return <PreviewLayout {...props} />;
  }

  if (props.mode === AppMode.CONFIG) {
    return (
      <AppConfigView 
        config={props.projectConfig} 
        onUpdate={props.setProjectConfig} 
        onBack={() => props.setMode(AppMode.EDIT)} 
      />
    );
  }

  return <EditorLayout {...props} />;
};

export default DashboardView;
