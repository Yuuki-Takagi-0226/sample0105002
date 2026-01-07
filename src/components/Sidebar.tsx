import React from 'react';
import { ClipboardIcon, UserIcon } from './icons';
import './Sidebar.css';

export const Sidebar: React.FC = () => {
  return (
    <aside className="sidebar">
      <div className="logo">Smart<br/>Order</div>
      <div className="logo-sub">ホーム</div>
      
      <a href="#" className="nav-item active">
        <ClipboardIcon className="nav-icon" size={24} />
        <span className="nav-label">受注一覧</span>
      </a>
      
      <div className="user-section">
        <div className="user-avatar">
          <UserIcon className="small-icon" size={16} />
        </div>
        <div className="user-name">高木 咲英</div>
      </div>
    </aside>
  );
};
