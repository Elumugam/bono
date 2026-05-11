# Profile Photo Fix - TODO


## ✅ 1. Update upload handler (BonoCardPage.tsx)
- FileReader for preview only
- Extract filename from File.name  
- Store filename in profileImageUrl


## ✅ 2. Fix API storage (api.ts)
- Save/retrieve filename (no base64)
- Prepend `/assets/` for img src

## ✅ 3. Update LawyersPage BONO cards
- `src={`/assets/${filename}`}`
- Fallback initials avatar

## [ ] 4. Test
- `pnpm typecheck`
- `pnpm build` 
- dev server: upload → list → multi-tab sync

## [ ] 5. Cleanup
- Update TODO.md ✅
- attempt_completion

