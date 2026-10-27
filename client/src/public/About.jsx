import {Link} from 'react-router-dom';
import { ArrowUpRight, HeartHandshake, Compass, Sprout, ShieldCheck } from 'lucide-react';

const values=[[Compass,'Clarity over clutter','Fitness information should help you make sense of your habits, not overwhelm you.'],
              [Sprout,'Consistency over perfection','Small actions repeated over time can matter more than an occasional perfect day.'],
              [HeartHandshake,'A journey that is yours','Your goals, your pace, and your choices should stay at the center of your experience.'],
              [ShieldCheck,'Respect for your information','Personal fitness records deserve thoughtful privacy and careful handling.']
            ];

export default function About() {
    return <>
    <section className="page-hero">
        <div className="container narrow">
            <div className="eyebrow">WHY ELEVFIT</div>
            <h1>Fitness is a journey, not a <em>finish line.</em></h1>
            <p>We believe the best fitness routine is the one you can understand, adapt, and keep coming back to.</p>
        </div>
    </section>
    <section className='section-pad'>
        <div className='container about-intro'>
            <div className='about-art'>
                <div className='about-circle'><Sprout size={54} /></div>
                <span className='about-art-label'>KEEP GROWING</span>
            </div>
            <div>
                <div className='eyebrow'>OUR POINT OF VIEW</div>
                <h2>Make progress feel <em>possible.</em></h2>
                <p className="body-large">Formwell is imagined as a practical home for your fitness journey: workouts, nutrition, goals, and progress in one clear experience.</p>
                <p>Instead of chasing every metric, focus on the details that help you understand your own patterns. Use your records to ask better questions, celebrate the work you've done, and choose your next step.</p>
                <Link to="/features" className="text-link">Explore the features <ArrowUpRight size={16}/></Link>
            </div>
        </div>
    </section>
    <section className='values-section section-pad'>
        <div className='container'>
            <div className='section-heading'>
                <div>
                    <div className='eyebrow'>WHAT GUIDES US</div>
                    <h2>Good habits need a <em>good foundation.</em></h2>
                </div>
                <p>Every feature should make your fitness journey a little easier to navigate.</p>
            </div>
            <div className='values-grid'>
                {values.map(([Icon,title,desc])=><article className="value-card" key={title}><Icon size={25}/><h3>{title}</h3><p>{desc}</p></article>)}
            </div>
        </div>
    </section>
    <section className='cmple-cta'>
        <div className='container'>
            <h2>Ready to build a routine that fits <em>you?</em></h2>
            <Link to="/register" className="button button-dark">Start your journey <ArrowUpRight size={16}/></Link>
        </div>
    </section>
    </>
}