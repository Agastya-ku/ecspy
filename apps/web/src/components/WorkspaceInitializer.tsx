"use client";

import { useEffect, useState } from 'react';
import { useGlobalStore } from '@/store/global.store';
import { createClient } from '@/lib/supabase/client';
import { ContactSalesModal } from './modals/ContactSalesModal';
import { RenameWorkspaceModal } from './modals/RenameWorkspaceModal';

export function WorkspaceInitializer() {
  const { setWorkspaceName } = useGlobalStore();
  const [isRenameOpen, setIsRenameOpen] = useState(false);

  useEffect(() => {
    async function loadWorkspaceName() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Check if user is a member
      const { data: memberShip } = await supabase
        .from('team_members')
        .select('owner_id')
        .eq('email', user.email)
        .single();

      const targetId = memberShip ? memberShip.owner_id : user.id;

      const { data: profile } = await supabase
        .from('profiles')
        .select('company_name')
        .eq('id', targetId)
        .single();

      if (profile?.company_name) {
        setWorkspaceName(profile.company_name);
      }
    }

    loadWorkspaceName();
  }, [setWorkspaceName]);

  // Expose a global event for opening rename modal
  useEffect(() => {
    const handleOpenRename = () => setIsRenameOpen(true);
    const handleOpenContact = () => useGlobalStore.getState().openContactSales();
    
    window.addEventListener('open-rename-modal', handleOpenRename);
    window.addEventListener('open-contact-sales', handleOpenContact);
    
    return () => {
      window.removeEventListener('open-rename-modal', handleOpenRename);
      window.removeEventListener('open-contact-sales', handleOpenContact);
    };
  }, []);

  return (
    <>
      <ContactSalesModal />
      <RenameWorkspaceModal isOpen={isRenameOpen} onClose={() => setIsRenameOpen(false)} />
    </>
  );
}
