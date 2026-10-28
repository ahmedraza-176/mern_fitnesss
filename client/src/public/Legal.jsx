export default function Legal({type}) {
    const privacy = type === 'privacy'
    return (
    <section className="section-pad legal-page">
        <div className="container narrow">
            <div className="eyebrow">LAST UPDATED: OCTOBER 2026</div>
            <h1>{privacy ? 'Privacy policy' : 'Terms of use'}</h1>
            <p className="body-large">{privacy ? 'This page explains, at a high level, how a fitness-tracking service may handle information. Replace this starter text with a policy reviewed for your actual product and jurisdictions.':'These terms are starter content for a fitness-tracking website. Have them reviewed and adapted before launching the service.'}</p>
            {(privacy ? [
                 ['1. Information you provide','The service may process account details, profile information, workout records, meal logs, goals, measurements, support requests, and preferences you choose to submit.'],
                 ['2. How information is used','Information may be used to provide account features, display your records, respond to support requests, protect the service, and improve reliability.'],
                 ['3. Sensitive fitness information','Fitness and nutrition records can be personal. Limit collection to what the service needs and do not share private records publicly without a clear user choice.'],
                 ['4. Security and retention','Use access controls, secure transport, password hashing, backups, and documented retention practices. No online system can promise absolute security.'],
                 ['5. Your choices','The finished product should explain how users can access, correct, export, or delete their information and manage consent where applicable.'],
                 ['6. Contact','For privacy questions, provide a monitored contact address before launching.']
            ]:[
                ['1. The service','Formwell is intended as a tool for recording and reviewing fitness-related activities and personal goals. Features may change as the service develops.'],
                ['2. Not medical advice','Information and AI-generated suggestions are for general informational purposes and do not diagnose, treat, or prevent medical conditions. Consult a qualified professional for medical advice.'],
                ['3. Your account','Keep your login credentials secure and provide accurate account information. You are responsible for activity performed through your account, subject to applicable law.'],
                ['4. Responsible use','Do not misuse the service, attempt unauthorized access, upload unlawful content, or interfere with the service or other users.'],
                ['5. Availability','The service is provided subject to maintenance, outages, and changes. No particular uptime or uninterrupted availability is guaranteed by this starter text.'],
                ['6. Changes and contact','Terms may need updating as the product evolves. Publish a real contact address and provide notice where required.']
            ]
            ).map(([h,p]) => <section className="legal-block" key={h}>
                <h2>{h}</h2>
                <p>{p}</p>
            </section>)}
            <div className="form-alert warning">Important: this is placeholder copy for development, not legal advice or a production-ready legal document.</div>
        </div>
    </section>
    )
}