const { getSupabase } = require('./_lib/supabase');
const { sendConfirmationEmail } = require('./_lib/resend');
const { isValidEmail, cleanText } = require('./_lib/validate');
const { isRateLimited } = require('./_lib/rateLimit');

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  if (isRateLimited(event)) {
    return {
      statusCode: 429,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: 'Πολλές αιτήσεις. Δοκιμάστε ξανά σε λίγο.' }),
    };
  }

  let payload;
  try {
    payload = JSON.parse(event.body || '{}');
  } catch {
    return { statusCode: 400, body: JSON.stringify({ error: 'Μη έγκυρο αίτημα.' }) };
  }

  // Honeypot: αόρατο πεδίο στη φόρμα — μόνο bots το συμπληρώνουν.
  if (payload.botField) {
    return { statusCode: 200, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ok: true }) };
  }

  const unitId = cleanText(payload.unitId, 100);
  const email = (payload.email || '').trim();
  const name = cleanText(payload.name, 100);
  const phone = cleanText(payload.phone, 40);

  // Γενική λίστα (19/12/2026): unitId "all" = «ειδοποίησέ με για οποιοδήποτε
  // διαμέρισμα». Χωρίς αλλαγή σχήματος στη βάση: γράφεται μία εγγραφή ανά
  // διαμέρισμα στον ίδιο πίνακα waitlist, οπότε όταν ο admin ελευθερώσει
  // οποιοδήποτε, το υπάρχον email διαθεσιμότητας φεύγει κανονικά.
  // Λίστα περιοχής (19/12/2026): unitId "area:kormpi" = όλα τα διαμερίσματα
  // μιας περιοχής, για το κουμπί «Ειδοποίησέ με» στις κάρτες της αρχικής.
  const areaMatch = /^area:([a-z]+)$/.exec(unitId || '');
  if ((unitId === 'all' || areaMatch) && isValidEmail(email)) {
    try {
      const supabase = getSupabase();
      let query = supabase.from('units').select('id, location_name');
      if (areaMatch) query = query.eq('location_key', areaMatch[1]);
      const { data: units, error: unitsError } = await query;
      if (unitsError) throw unitsError;
      if (!units || units.length === 0) throw new Error('no units');

      const { data: rows, error: upsertError } = await supabase
        .from('waitlist')
        .upsert(
          units.map((u) => ({ unit_id: u.id, email, name, phone, notified_at: null, unsubscribed: false })),
          { onConflict: 'unit_id,email' }
        )
        .select('id');
      if (upsertError) throw upsertError;

      await sendConfirmationEmail({
        to: email,
        waitlistId: rows[0].id,
        locationName: areaMatch
          ? `όλα τα διαμερίσματα στην περιοχή ${units[0].location_name}`
          : 'όλες τις περιοχές (Ηλιούπολη, Αργυρούπολη, Κόρμπι, Βύρωνας)',
        unitLabel: null,
        general: true,
      });

      return { statusCode: 200, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ok: true }) };
    } catch (err) {
      return {
        statusCode: 500,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ error: 'Κάτι πήγε στραβά. Δοκιμάστε ξανά αργότερα.' }),
      };
    }
  }

  if (!unitId || !isValidEmail(email)) {
    return {
      statusCode: 400,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: 'Χρειάζεται έγκυρο email και διαμέρισμα.' }),
    };
  }

  try {
    const supabase = getSupabase();

    const { data: unit, error: unitError } = await supabase
      .from('units')
      .select('id, label, location_name, rented')
      .eq('id', unitId)
      .maybeSingle();

    if (unitError) throw unitError;
    if (!unit) {
      return {
        statusCode: 404,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ error: 'Το διαμέρισμα δεν βρέθηκε.' }),
      };
    }

    // Upsert: αν το email έχει ήδη εγγραφεί για αυτό το unit, δεν
    // δημιουργείται δεύτερη εγγραφή (unique constraint unit_id+email)
    // — απλά ξαναενεργοποιείται αν είχε γίνει unsubscribe/notified.
    const { data: row, error: upsertError } = await supabase
      .from('waitlist')
      .upsert(
        {
          unit_id: unitId,
          email,
          name,
          phone,
          notified_at: null,
          unsubscribed: false,
        },
        { onConflict: 'unit_id,email' }
      )
      .select('id')
      .single();

    if (upsertError) throw upsertError;

    await sendConfirmationEmail({
      to: email,
      waitlistId: row.id,
      locationName: unit.location_name,
      unitLabel: unit.label,
    });

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ok: true }),
    };
  } catch (err) {
    return {
      statusCode: 500,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: 'Κάτι πήγε στραβά. Δοκιμάστε ξανά αργότερα.' }),
    };
  }
};
