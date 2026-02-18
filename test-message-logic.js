// Test message handler logic
const testPrefix = "/";

function testMessageHandler(content) {
  console.log(`\nTesting: "${content}"`);
  
  if (content.indexOf(testPrefix) !== 0) {
    console.log("  → No prefix, handling non-command features");
    return;
  }
  
  console.log("  ✅ Has prefix");
  const args = content.slice(testPrefix.length).trim().split(/ +/g);
  const cmd = args.shift().toLowerCase();
  
  console.log(`  → Command: "${cmd}"`);
  console.log(`  → Args: [${args.join(", ")}]`);
}

// Test cases
testMessageHandler("/ping");
testMessageHandler("/help command");
testMessageHandler("hello world");
testMessageHandler("/");
testMessageHandler("/ ping");

console.log("\n✅ Test complete");
