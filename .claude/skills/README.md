# Skills για τη βελτίωση της σελίδας

Τα φορτώνει το Claude Code (cloud ή τοπικά) όταν δουλεύει σε αυτό το repo.

| Skill | Πηγή | Άδεια | Για τι |
|---|---|---|---|
| impeccable | github.com/pbakaus/impeccable (v4.13.16) | Apache 2.0 | critique, audit, polish, animate, layout, typeset, optimize |
| web-quality-audit, performance, core-web-vitals, accessibility, seo, best-practices | github.com/addyosmani/web-quality-skills | MIT | Lighthouse: ταχύτητα, WCAG, SEO, ασφάλεια |
| frontend-design | github.com/anthropics/skills | Apache 2.0 | αισθητική κατεύθυνση, όχι «template» εμφάνιση |
| cro, copywriting, copy-editing, marketing-psychology, schema | github.com/coreyhaines31/marketingskills | MIT | μετατροπή επισκεπτών σε επαφές, κείμενα, εμπιστοσύνη, structured data |
| web-design-guidelines | github.com/vercel-labs/agent-skills | MIT | έλεγχος κώδικα UI με τους κανόνες Web Interface Guidelines της Vercel |
| webapp-testing | github.com/anthropics/skills | Apache 2.0 | δοκιμές σελίδας με Playwright (κλικ, φόρμες, screenshots) |
| ai-seo | github.com/coreyhaines31/marketingskills (χωρίς evals) | MIT | ορατότητα σε ChatGPT, Perplexity, AI Overviews, llms.txt |
| motionsites-web-builder | github.com/Motionsites-AI/claude-skill (χωρίς τους φακέλους examples/media, που δεν επιτρέπεται να αναδημοσιευτούν) | MIT | κινηματογραφικά hero και εφέ· από εδώ η μαύρη ενότητα με τις λέξεις που φωτίζονται |

Σημειώσεις:
- Το impeccable κατεβάζει μόνο του το εργαλείο του (engine) από τα GitHub releases του, με έλεγχο checksum. Δεν μπαίνει στο repo.
- Τα hooks του impeccable (αυτόματος έλεγχος σε κάθε αλλαγή) ΔΕΝ είναι ενεργά.
- Ο φάκελος .claude δεν σερβίρεται στη σελίδα (redirect 404 στο netlify.toml).
