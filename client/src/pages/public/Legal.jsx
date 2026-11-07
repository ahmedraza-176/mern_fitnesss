const CONTENT = {
  privacy: {
    title: 'Privacy policy',
    intro: 'This page explains, in plain language, what information ElevFit stores and how it is used.',
    sections: [
      ['What we store', 'Your account details (name, username, email, hashed password), the workouts, meals and progress entries you log, and your stated preferences and goals.'],
      ['How it is used', 'Solely to run the app for you: showing your dashboard, computing streaks and records, and powering the AI assistant with your own data.'],
      ['Who can see it', 'Only you, and administrators acting to maintain the service. We do not sell your data.'],
      ['Your controls', 'You can export your workouts, nutrition and progress as CSV at any time, and permanently delete your account and all associated data from Settings.']
    ]
  },
  terms: {
    title: 'Terms of use',
    intro: 'By using ElevFit you agree to the following.',
    sections: [
      ['Not medical advice', 'ElevFit, including its AI assistant, provides general fitness and nutrition information only. It is not a substitute for professional medical advice. Consult a qualified professional before starting a new training or nutrition program.'],
      ['Your account', 'You are responsible for keeping your login credentials secure and for the accuracy of the information you log.'],
      ['Acceptable use', 'Do not use the service to upload unlawful content or attempt to access other users\u2019 data.'],
      ['Changes', 'We may update these terms as the product evolves; continued use of ElevFit after a change constitutes acceptance of the updated terms.']
    ]
  }
};

export default function Legal({ page }) {
  const content = CONTENT[page] || CONTENT.privacy;
  return (
    <section className="section-pad"><div className="container narrow legal-page">
      <h1>{content.title}</h1>
      <p className="body-large">{content.intro}</p>
      {content.sections.map(([heading, text]) => (
        <div className="legal-block" key={heading}><h2>{heading}</h2><p>{text}</p></div>
      ))}
    </div></section>
  );
}
