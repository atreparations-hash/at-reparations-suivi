import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const { email, numero, type, modele } = await request.json();

    if (!email || !numero) {
      return NextResponse.json({ error: "Données manquantes" }, { status: 400 });
    }

    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "Clé Resend manquante" }, { status: 500 });
    }

    const appareil = modele ? `${type} ${modele}` : type;

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "AT Réparations <onboarding@resend.dev>",
        to: [email],
        subject: `Votre appareil est prêt – ${numero}`,
        html: `
          <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto;">
            <h2 style="color: #65a30d;">AT Réparations</h2>
            <p>Bonjour,</p>
            <p>Votre appareil <strong>${appareil}</strong> (n° <strong>${numero}</strong>) est <strong>prêt à être récupéré</strong>.</p>
            <p>Vous pouvez venir le chercher au magasin.</p>
            <p style="margin-top: 24px; color: #666; font-size: 14px;">
              AT Réparations – Brétignolles-sur-Mer<br/>
              06 14 02 44 83
            </p>
          </div>
        `,
      }),
    });

    if (!res.ok) {
      const err = await res.text();
      console.error("Resend error:", err);
      return NextResponse.json({ error: "Erreur d'envoi" }, { status: 500 });
    }

    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}