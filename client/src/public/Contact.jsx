import { Mail, MessageCircle, Clock, } from 'lucide-react';
import ContactForm from '../components/forms/ContactForm.jsx';

export default function Contact() {
    return <>
        <section className="page-hero">
            <div className="container narrow">
                <div className="eyebrow">CONTACT US</div>
                <h1>We're here to <em>help you move forward.</em></h1>
                <p>Questions, feedback, or something not working as expected? Send us a note.</p>
            </div>
        </section>

        <section className="section-pad">
            <div className="container contact-layout">
                <div className="contact-info">
                    <h2>Let's talk.</h2>
                    <p>Share a little context so we can understand what you need.</p>
                    <div className="contact-info-item">
                        <span><Mail /></span>
                        <div>
                            <strong>Email</strong>
                            <p>hello@formwell.example</p>
                            <small>Example address — configure your real support inbox.</small>
                        </div>
                    </div>
                    <div className="contact-info-item">
                        <span><MessageCircle /></span>
                        <div>
                            <strong>Support tickets</strong>
                            <p>Messages are saved through the support API.</p>
                        </div>
                    </div>
                    <div className="contact-info-item">
                        <span><Clock /></span>
                        <div>
                            <strong>Response time</strong>
                            <p>We'll aim to respond as soon as possible.</p>
                        </div>
                    </div>
                </div>
                <ContactForm />
            </div>
        </section>
    </>

}
