import {Link} from 'react-router-dom';
import {ArrowUpRight, Dumbbell, Salad, ChartNoAxesCombined, Target, CalendarDays, Sparkles, FileText, Bell, Search } from 'lucide-react';

const items = [
 [Dumbbell,'Workout tracking','Create routines, record exercises, track sets and reps, and review completed sessions.','TRAIN WITH INTENTION'],
 [Salad,'Nutrition tracking','Log meals, serving sizes, calories, protein, carbohydrates, and fats.','MAKE EVERY MEAL COUNT'],
 [ChartNoAxesCombined,'Progress insights','Follow weight, measurements, performance records, and trends over time.','SEE THE BIGGER PICTURE'],
 [Target,'Goals & milestones','Choose measurable targets, track milestones, and celebrate consistency.','SMALL STEPS ADD UP'],
 [CalendarDays,'Your fitness calendar','Keep training plans, sessions, rest days, and reminders organized.','FIND YOUR RHYTHM'],
 [Sparkles,'AI Coach concept','Get contextual suggestions based on the fitness information you choose to share.','A HELPFUL STARTING POINT'],
 [FileText,'Reports & exports','Review activity and nutrition summaries and export your records.','YOUR DATA, YOUR WAY'],
 [Bell,'Reminders','Set prompts for workouts, meals, and personal routines.','STAY IN YOUR FLOW'],
 [Search,'Find what you need','Search your routines, food entries, and saved fitness information.','LESS TIME SEARCHING']
];

export default function Features() {
    return <>
    <section className="page-hero">
        <div className="container narrow">
            <div className="eyebrow">THE ELEVFit TOOLKIT</div>
            <h1>Everything you need to <em>keep moving.</em></h1>
            <p>Thoughtfull tools for the real work of getting stronger, and understanding your progress.</p>
            <Link to="/register" className='button button-lime'>Explore your tracker <ArrowUpRight size={17} /></Link>
        </div>
    </section>
    <section className='section-pad'>
        <div className='container'>
            <div className='feature-detail-grid'>
                {items.map(([Icon,title,desc,kicker],i) => <article className='feature-detail' key={title}>
                    <div className='detail-top'>
                        <span className='feature-icon'><Icon /></span>
                        <span className='card-index'>0{i+1}</span>
                    </div>
                    <span className='eyebrow'>{kicker}</span>
                    <h2>{title}</h2>
                    <p>{desc}</p>
                </article>)}
            </div>
        </div>
    </section>
    <section className='simple-cta'>
        <div className='container'>
            <h2>Your routine is personal.<br/><em>Your tools should be too.</em></h2>
            <Link to="/register" className='button button-lime'>Get started <ArrowUpRight size={16} /></Link>
        </div>
    </section>
    </>
}