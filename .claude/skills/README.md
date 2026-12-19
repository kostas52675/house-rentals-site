# Skills για τη βελτίωση της σελίδας

Τα φορτώνει το Claude Code (cloud ή τοπικά) όταν δουλεύει σε αυτό το repo.

| Skill | Πηγή | Άδεια | Για τι |
|---|---|---|---|
| impeccable | github.com/pbakaus/impeccable (v4.13.16) | Apache 2.0 | critique, audit, polish, animate, layout, typeset, optimize |
| web-quality-audit, performance, core-web-vitals, accessibility, seo, best-practices | github.com/addyosmani/web-quality-skills | MIT | Lighthouse: ταχύτητα, WCAG, SEO, ασφάλεια |
| frontend-design | github.com/anthropics/skills | Apache 2.0 | αισθητική κατεύθυνση, όχι «template» εμφάνιση |

Σημειώσεις:
- Το impeccable κατεβάζει μόνο του το εργαλείο του (engine) από τα GitHub releases του, με έλεγχο checksum. Δεν μπαίνει στο repo.
- Τα hooks του impeccable (αυτόματος έλεγχος σε κάθε αλλαγή) ΔΕΝ είναι ενεργά.
- Ο φάκελος .claude δεν σερβίρεται στη σελίδα (redirect 404 στο netlify.toml).
