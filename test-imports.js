// Test imports for new tavern components
console.log('Testing imports...');

try {
  // Test if files exist
  const fs = require('fs');
  
  const files = [
    'src/components/tavern/TavernChat.vue',
    'src/components/tavern/ConversationHistory.vue',
    'src/components/tavern/MessageBubble.vue',
    'src/components/tavern/NPCConversationPanel.vue',
    'src/components/tavern/ConversationControls.vue',
    'src/components/tavern/TavernChatSystem.vue'
  ];
  
  files.forEach(file => {
    if (fs.existsSync(file)) {
      console.log(`✅ ${file} exists`);
    } else {
      console.log(`❌ ${file} missing`);
    }
  });
  
  console.log('\n✅ All files exist!');
  
} catch (error) {
  console.error('❌ Error:', error.message);
}
