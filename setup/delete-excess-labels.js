#!/usr/bin/env node

import { FastMailClient } from './src/fastmail-client.js';
import dotenv from 'dotenv';

dotenv.config({ path: '../.env' });

async function deleteExcessLabels() {
  console.log('🧹 CLEANING UP EXCESS/DUPLICATE LABELS\n');
  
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
    
    // Define the CORRECT hierarchical structure we want to keep
    const correctStructure = {
      'Information': ['Newsletters', 'News'],
      'Financial': ['Receipts', 'Banking', 'Bills'],
      'Commerce': ['Orders', 'Subscriptions'],
      'Professional': ['GitHub', 'Security'],
      'Personal': ['Health', 'Travel']
    };
    
    const systemFolders = ['Inbox', 'Sent', 'Drafts', 'Trash', 'Spam', 'Archive'];
    
    console.log('📁 CURRENT FOLDER STRUCTURE:');
    console.log('='.repeat(80));
    
    const foldersToKeep = new Set();
    const foldersToDelete = [];
    
    // Add system folders to keep list
    systemFolders.forEach(name => foldersToKeep.add(name));
    
    // Add correct hierarchical structure to keep list
    Object.keys(correctStructure).forEach(parent => {
      foldersToKeep.add(parent);
      correctStructure[parent].forEach(child => {
        foldersToKeep.add(`${parent}/${child}`);
      });
    });
    
    // Analyze all folders
    mailboxes.forEach(mailbox => {
      const isSystemFolder = systemFolders.includes(mailbox.name);
      const isParentFolder = Object.keys(correctStructure).includes(mailbox.name);
      
      let folderPath = mailbox.name;
      if (mailbox.parentId) {
        const parent = mailboxes.find(mb => mb.id === mailbox.parentId);
        if (parent) {
          folderPath = `${parent.name}/${mailbox.name}`;
        }
      }
      
      const shouldKeep = foldersToKeep.has(folderPath) || foldersToKeep.has(mailbox.name);
      
      if (shouldKeep) {
        console.log(`✅ KEEP: ${folderPath} (${mailbox.totalEmails} emails)`);
      } else {
        console.log(`❌ DELETE: ${folderPath} (${mailbox.totalEmails} emails)`);
        foldersToDelete.push({
          id: mailbox.id,
          name: folderPath,
          emailCount: mailbox.totalEmails
        });
      }
    });
    
    console.log('\n🗑️  FOLDERS MARKED FOR DELETION:');
    console.log('='.repeat(60));
    
    if (foldersToDelete.length === 0) {
      console.log('✅ No excess folders found - structure is already clean!');
      return;
    }
    
    let totalEmailsToMove = 0;
    foldersToDelete.forEach((folder, index) => {
      console.log(`${index + 1}. ${folder.name} (${folder.emailCount} emails)`);
      totalEmailsToMove += folder.emailCount;
    });
    
    console.log(`\n📊 Total emails to relocate: ${totalEmailsToMove}`);
    
    // Get Archive folder for moving emails
    const archiveFolder = mailboxes.find(mb => mb.name === 'Archive');
    if (!archiveFolder) {
      console.log('❌ Archive folder not found - cannot relocate emails');
      return;
    }
    
    console.log('\n🚚 RELOCATING EMAILS AND DELETING EXCESS FOLDERS:');
    console.log('='.repeat(80));
    
    let totalMoved = 0;
    let totalDeleted = 0;
    
    for (const folder of foldersToDelete) {
      try {
        console.log(`\n📂 Processing: ${folder.name}`);
        
        // Move emails to Archive if folder has any
        if (folder.emailCount > 0) {
          console.log(`   📧 Moving ${folder.emailCount} emails to Archive...`);
          
          const emailResult = await client.getEmails(folder.id, folder.emailCount, 0);
          if (emailResult?.emails?.length) {
            const emailIds = emailResult.emails.map(e => e.id);
            await client.moveEmailsToMailbox(emailIds, archiveFolder.id);
            totalMoved += emailIds.length;
            console.log(`   ✅ Moved ${emailIds.length} emails to Archive`);
          }
          
          // Small delay to prevent API overwhelming
          await new Promise(resolve => setTimeout(resolve, 1000));
        }
        
        // Delete the empty folder
        console.log(`   🗑️  Deleting folder: ${folder.name}`);
        await client.deleteMailbox(folder.id);
        totalDeleted++;
        console.log(`   ✅ Deleted successfully`);
        
      } catch (error) {
        console.log(`   ❌ Error processing ${folder.name}: ${error.message}`);
      }
    }
    
    console.log('\n🎉 CLEANUP COMPLETE!');
    console.log('='.repeat(60));
    console.log(`📧 Emails relocated to Archive: ${totalMoved}`);
    console.log(`🗑️  Excess folders deleted: ${totalDeleted}/${foldersToDelete.length}`);
    console.log('✅ Email organization structure is now clean and optimized!');
    
  } catch (error) {
    console.log('❌ Error:', error.message);
  }
}

deleteExcessLabels().catch(console.error);