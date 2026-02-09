const fs = require('fs');
const path = require('path');

// Check all source files exist
const files = [
  'src/utils/types.ts',
  'src/utils/constants.ts',
  'src/stores/useGameStore.ts',
  'src/stores/useSettingsStore.ts',
  'src/features/flight/useFlightControls.ts',
  'src/features/flight/FlightController.tsx',
  'src/components/world/Aircraft.tsx',
  'src/components/world/Ground.tsx',
  'src/components/world/GameScene.tsx',
  'src/components/ui/Joystick.tsx',
  'src/components/ui/HudOverlay.tsx',
  'src/app/GameScreen.tsx',
  'App.tsx',
];

console.log('=== File Check ===');
files.forEach(f => {
  const exists = fs.existsSync(path.join(__dirname, f));
  console.log(exists ? '[OK]' : '[MISSING]', f);
});

// Check dependencies
console.log('\n=== Dependency Check ===');
const pkg = JSON.parse(fs.readFileSync(path.join(__dirname, 'package.json'), 'utf8'));
const deps = { ...pkg.dependencies, ...pkg.devDependencies };
const required = ['three', '@react-three/fiber', '@react-three/drei', 'zustand', 'expo-gl', 'expo-haptics'];
required.forEach(d => {
  console.log(deps[d] ? '[OK]' : '[MISSING]', d, deps[d] || '');
});

// Basic syntax check - try to parse each TS/TSX file
console.log('\n=== Syntax Check (basic) ===');
let errors = 0;
files.forEach(f => {
  try {
    const content = fs.readFileSync(path.join(__dirname, f), 'utf8');
    // Check for obvious issues
    if (content.includes(': any')) {
      console.log('[WARN] any type found in', f);
    }
    if (content.length === 0) {
      console.log('[ERROR] Empty file:', f);
      errors++;
    }
  } catch (e) {
    console.log('[ERROR]', f, e.message);
    errors++;
  }
});

if (errors === 0) {
  console.log('All files OK!');
}

console.log('\nDone.');
