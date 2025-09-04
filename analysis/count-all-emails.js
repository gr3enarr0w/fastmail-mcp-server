#!/usr/bin/env node

import { FastMailClient } from '../src/fastmail-client.js';
import dotenv from 'dotenv';

dotenv.config({ path: '../.env' });

async function countAllEmails() {
  console.log('📊 COUNTING ALL EMAILS IN ENTIRE SYSTEM\n');
  
  const client = new FastMailClient(
    process.env.FASTMAIL_API_TOKEN,
    'clark@clarkeverson.com',
    'clark@clarkeverson.com',
    'clarkeverson.com',
    'https://api.fastmail.com/jmap/session'
  );
  
  try {
    await client.authenticate();
    const mailboxes = await client.getMailboxes();
    
    console.log('📂 COMPLETE EMAIL INVENTORY:');
    console.log('='.repeat(70));
    
    let totalSystemEmails = 0;
    let hierarchicalEmails = 0;
    let inboxEmails = 0;
    let oldFolderEmails = 0;
    let systemFolderEmails = 0;
    
    // Categorize all mailboxes
    const hierarchicalParents = ['Information', 'Financial', 'Commerce', 'Professional', 'Personal'];
    const systemFolders = ['Inbox', 'Sent', 'Drafts', 'Trash', 'Archive', 'Spam'];
    const oldFolders = [
      'Newsletter', 'screened-newsletters', 'Updates', 'Education', 'News',
      'Banking', 'Transactions', 'Shopping', 'Technical', 'Unsubscribed',
      'NeedsAction', 'Notifications', 'Snoozed'
    ];
    
    console.log('🏗️  HIERARCHICAL STRUCTURE:');
    hierarchicalParents.forEach(parentName => {
      const parent = mailboxes.find(mb => mb.name === parentName);
      if (parent) {
        console.log(`📂 ${parentName} (${parent.totalEmails} emails)`);
        hierarchicalEmails += parent.totalEmails;
        totalSystemEmails += parent.totalEmails;
        
        const children = mailboxes.filter(mb => mb.parentId === parent.id);
        children.forEach(child => {
          console.log(`   └── ${child.name} (${child.totalEmails} emails)`);
          hierarchicalEmails += child.totalEmails;
          totalSystemEmails += child.totalEmails;
        });
      }
    });
    
    console.log('\n📥 SYSTEM FOLDERS:');
    systemFolders.forEach(folderName => {
      const folder = mailboxes.find(mb => mb.name === folderName);
      if (folder) {
        console.log(`📂 ${folderName} (${folder.totalEmails} emails)`);
        if (folderName === 'Inbox') {
          inboxEmails = folder.totalEmails;
        } else {
          systemFolderEmails += folder.totalEmails;
        }
        totalSystemEmails += folder.totalEmails;
      }
    });
    
    console.log('\n🗂️  OLD FOLDERS (NEED TO BE ORGANIZED):');
    oldFolders.forEach(folderName => {
      const folder = mailboxes.find(mb => mb.name === folderName && !mb.parentId);
      if (folder && folder.totalEmails > 0) {
        console.log(`📂 ${folderName} (${folder.totalEmails} emails) ⚠️  NEEDS MIGRATION`);
        oldFolderEmails += folder.totalEmails;
        totalSystemEmails += folder.totalEmails;
      }
    });
    
    // Check for any other folders not accounted for
    console.log('\n🔍 OTHER/UNKNOWN FOLDERS:');
    const accountedFolders = [...hierarchicalParents, ...systemFolders, ...oldFolders];
    let otherEmails = 0;
    
    mailboxes.forEach(mb => {
      const isHierarchicalChild = hierarchicalParents.some(parent => {
        const parentMb = mailboxes.find(p => p.name === parent);
        return parentMb && mb.parentId === parentMb.id;
      });
      
      const isSubFolder = mb.parentId && !isHierarchicalChild;
      const isUnaccounted = !accountedFolders.includes(mb.name) && !mb.parentId && !isSubFolder;
      
      if (isUnaccounted || isSubFolder) {
        console.log(`📂 ${mb.name} (${mb.totalEmails} emails)${mb.parentId ? ' [sub-folder]' : ''}`);
        otherEmails += mb.totalEmails;
        totalSystemEmails += mb.totalEmails;
      }
    });
    
    console.log('\n📊 COMPLETE SYSTEM SUMMARY:');
    console.log('='.repeat(50));
    console.log(`📧 Total emails in entire system: ${totalSystemEmails}`);
    console.log(`✅ Emails in hierarchical structure: ${hierarchicalEmails} (${((hierarchicalEmails/totalSystemEmails)*100).toFixed(1)}%)`);
    console.log(`📥 Emails in Inbox (need categorization): ${inboxEmails}`);
    console.log(`⚠️  Emails in old folders (need migration): ${oldFolderEmails}`);
    console.log(`📁 Emails in system folders: ${systemFolderEmails}`);
    console.log(`❓ Emails in other folders: ${otherEmails}`);
    
    const unorganizedEmails = inboxEmails + oldFolderEmails;
    console.log(`\n🎯 EMAILS STILL NEEDING ORGANIZATION: ${unorganizedEmails}`);
    
    if (unorganizedEmails > 0) {
      console.log('\n📋 NEXT ACTIONS NEEDED:');
      console.log('='.repeat(40));
      if (oldFolderEmails > 0) {
        console.log(`1. 📧 Migrate ${oldFolderEmails} emails from old folders to hierarchy`);
      }
      if (inboxEmails > 0) {
        console.log(`2. 📥 Categorize ${inboxEmails} inbox emails into hierarchy`);
      }
      console.log('3. 🗑️  Delete empty old folders');
      console.log('4. 📝 Update sieve rules for automatic organization');
    } else {
      console.log('\n🎉 ALL EMAILS ARE ORGANIZED!');
    }
    
  } catch (error) {
    console.log('❌ Error:', error.message);
  }
}

countAllEmails().catch(console.error);