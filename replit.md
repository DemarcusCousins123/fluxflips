# FlipTrack - Car Flipping CRM

## Overview
A mobile Car Flipping CRM app built with Expo/React Native. Tracks car deals from lead to sale with profit calculations, contact info, listing links, and notes.

## Recent Changes
- **Feb 2026**: Initial build - dashboard, add/edit deals, deal detail, pipeline filtering, swipe-to-delete

## Architecture
- **Frontend**: Expo Router (file-based routing), React Native
- **State**: React Context + AsyncStorage for local persistence
- **Styling**: StyleSheet with DM Sans custom font
- **Theme**: Dark mode with emerald green accents

### Key Files
- `app/index.tsx` - Dashboard with stats, pipeline filter, deal list
- `app/add-deal.tsx` - Add new deal form (modal)
- `app/deal/[id].tsx` - Deal detail screen
- `app/edit-deal/[id].tsx` - Edit deal form (modal)
- `lib/deals-context.tsx` - Deal state management + AsyncStorage persistence
- `components/DealCard.tsx` - Deal list card with swipe-to-delete
- `components/StatCard.tsx` - Dashboard stat cards
- `components/StatusBadge.tsx` - Pipeline status badges
- `components/PipelineFilter.tsx` - Horizontal filter pills

### Navigation
- Stack navigation (no tabs)
- Index → Deal Detail → Edit Deal
- Add Deal & Edit Deal presented as modals

## User Preferences
- Dark theme
- No authentication (local-only storage)
- No backend database needed
