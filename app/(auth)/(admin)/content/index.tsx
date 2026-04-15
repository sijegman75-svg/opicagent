// Design Ref: §5.4 — Content Management route (thin wrapper)
// Plan SC: SC-8 — 관리자 이미지+문장 콘텐츠 등록
import React from 'react';
import ContentManager from '@/features/content/components/ContentManager';

export default function ContentManagementPage() {
  return <ContentManager />;
}
