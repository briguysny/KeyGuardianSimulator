# Key Guardian - Bitcoin Cold Storage Training Simulator

An interactive simulator for learning and practicing realistic Bitcoin self-custody workflows.

## Project Structure

```
src/
  app/                    # Next.js App Router pages
    layout.tsx           # Root layout
    page.tsx             # Home page
    seed-lab/            # Seed Lab module
    device-lab/          # Device Lab module
    wallet-lab/          # Wallet Lab module
    backup-lab/          # Backup Lab module
    recovery-lab/        # Recovery Lab module
    scenarios/           # Scenario Runner
      [id]/              # Dynamic scenario pages
  
  components/
    layout/              # Layout components (AppShell, SidebarNav, TopBar)
    common/              # Reusable UI components (Card, Button, Stepper, Modal)
    seed/                # Seed-related components
    devices/             # Device-related components
    wallets/             # Wallet-related components
    backups/             # Backup-related components
    recovery/            # Recovery-related components
  
  core/
    models/              # Domain models (TypeScript interfaces)
    engine/              # Simulation engine and flows
  
  store/                 # Zustand state management
    simulationStore.ts   # Main simulation state
    uiStore.ts           # UI state
  
  content/               # Static content and presets
    devices.ts
    scenarios.ts
    presets/
```

## Getting Started

1. Install dependencies:
```bash
npm install
```

2. Run the development server:
```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **State Management**: Zustand
- **Styling**: TailwindCSS

## Modules

### Seed Lab
Practice creating, entering, and verifying seed phrases safely.

### Device Lab
Simulate hardware wallet setup, initialization, and operations.

### Wallet Lab
Create and manage single-sig and multisig wallet configurations.

### Backup Lab
Design and manage backup strategies for your seeds.

### Recovery Lab
Practice recovery workflows using your backups.

### Scenarios
Run guided scenarios to test your self-custody skills.

## Development Status

This is a scaffold/prototype. Core functionality is not yet implemented - this provides the structural foundation for the simulator.

