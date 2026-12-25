cd /home/claude/pv && cp ../preview/out-new/site.html new.html 2>/dev/null; git add new.html sheet.html ba.html pg.html multi.html && git commit -q --amend -m "Preview build of redesign/minimal (temporary)

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>" && git push -qf origin redesign-preview 2>&1 | tail -2
