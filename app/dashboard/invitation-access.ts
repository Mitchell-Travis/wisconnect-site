export const staffPermissions = [
  {key: 'businesses.edit', label: 'Edit businesses', description: 'Create and edit business listings.'},
  {key: 'businesses.publish', label: 'Publish businesses', description: 'Publish, archive and restore listings.'},
  {key: 'applications.review', label: 'Review applications', description: 'Review introductions and add private notes.'},
  {key: 'inquiries.manage', label: 'Manage inbox', description: 'Read inquiries, assign follow-up and add notes.'},
  {key: 'reports.view', label: 'View reports', description: 'Read and export operational reports.'},
] as const;

export type InvitationAccess = {role: 'member' | 'staff' | 'admin'; capabilities: string[]; password?: string};
export const invitationRoleLabel = (role?: InvitationAccess['role']) => role === 'admin' ? 'Administrator' : role === 'staff' ? 'Staff' : 'Member';
