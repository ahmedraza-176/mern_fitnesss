import {Link} from 'react-router-dom';
import { ArrowUpRight, ChartNoAxesCombined, Check, Activity, Dumbbell, Salad, Play, Sparkles, MoveUpRight } from "lucide-react";

const features = [
  {icon:Dumbbell,title:'Training that adds up',text:'Build routines, record sets, and see how your effort compounds over time.'},
  {icon:Salad,title:'Nutrition without the noise',text:'Log meals and keep calories and macros in view without losing the big picture.'},
  {icon:ChartNoAxesCombined,title:'Progress you can feel',text:'Turn everyday records into clear trends, personal bests, and meaningful milestones.'}
];
const faqs = [
  ['Is Formwell suitable for beginners?','Absolutely. Start with a simple goal and a few records. You can add more detail as your routine grows.'],
  ['Can I track workouts and nutrition together?','Yes. The product is designed to bring training, nutrition, goals, and progress into one place.'],
  ['Does Formwell provide medical advice?','No. Formwell is a tracking and educational tool, not a substitute for a qualified healthcare professional.']
];

export default function Home() {
    return <>
        <section className="hero section-pad">
            <div className="container hero-grid">
                <div className="hero-copy">
                  <div className="eyebrow"><span className="eyebrow-dot"/> YOUR ROUTINE, REIMAGINED</div><h1>BUILD a stronger you. <em>One day at a time.</em></h1><p className="hero-lede">A calmer, smarter way yo track your workout, nutrition, and progress — all in one place.</p>
                     <div className="hero-actions"><Link to="/register" className="button button-lime">Start for free <ArrowUpRight size={17} /></Link><Link to="/features" className="text-link"><span className="play-icon"><Play size={13} fill="currentColor" /></span> Explore features</Link></div>
                     <div className="hero-proof"><div className="avatar-stack"><span>J</span><span>M</span><span>A</span><span>+</span></div><div><strong>A little progress, everyday.</strong><small>Made for real life and real routines.</small></div></div>
                </div>
                <div className="hero-visual"><div className="visual-glow"/><div className="dashboard-preview">
                  <div className="preview-top"><div><span className="preview-label">YOUR WEEK</span><h3>You're building momentum.</h3></div><span className="live-pill"><i/> On track</span></div>
                  <div className="preview-stats"><div><span>Workout time</span><strong>4h 25m</strong><small className="positive">↑ 12% this week</small></div><div><span>Sessions</span><strong>04 <small>/ 05</small></strong><small>Weekly target</small></div></div>
                  <div className="chart-panel"><div className="chart-heading"><strong>Activity overview</strong><span>THIS WEEK</span></div><div className="chart-bars">{[35,55,42,78,60,92,48].map((v,i)=><div className="bar-col" key={i}><div className={i===5?'bar active':'bar'} style={{height:`${v}%`}}/><small>{['M','T','W','T','F','S','S'][i]}</small></div>)}</div></div>
                  <div className="preview-bottom"><span className="round-icon"><Activity size={17}/></span><div><strong>Consistency is your superpower</strong><small>You're showing up. Keep going.</small></div><span className="mini-arrow"><MoveUpRight size={17}/></span></div>
                </div><div className="floating-note note-one"><span className="note-icon"><Check size={15}/></span><div><strong>Goal completed</strong><small>3 workouts this week</small></div></div><div className="floating-note note-two"><span className="note-spark"><Sparkles size={16}/></span><div><strong>Progress, not perfection</strong><small>Every entry counts</small></div></div></div>
            </div>
        </section>
        <section className="trust-strip">
            <div className="container trust-inner">
                <span>YOUR HEALTH, YOUR PACE</span>
                <div><Check size={15} /> Simple tracking</div>
                <div><Check size={15} /> Useful insights</div>
                <div><Check size={15} /> Your goals,your way</div>
            </div>
        </section>
        <section className="section-pad features-section">
            <div className="container">
                <div className="section-heading">
                    <div>
                        <div className="eyebrow">EVERYTHING IN ONE PLACE</div>
                        <h2>Less guesswork.<br/><em>More forward.</em></h2>
                    </div>
                    <p>Your fitness journey isn't one dimensional. Your tracker shouldn't be either.</p>
                </div>
                <div className="feature-grid">{features.map((f,i) => <article className="feature-card" key={f.title}><span className="feature-icon">{i===0?<Dumbbell/>:i===1?<Salad/>:<ChartNoAxesCombined/>}</span><span className="card-index">0{i+1}</span><h3>{f.title}</h3><p>{f.text}</p> <Link to="features" className="arrow-link">Discover more <ArrowUpRight size={16} /></Link></article>)}</div>
            </div>
        </section>
        <section className="dark-band section-pad">
            <div className="container dark-band-grid">
                <div>
                    <div className="eyebrow eyebrow-light">BUILT AROUND YOU</div>
                    <h2>Progress looks different<br/>on <em>everyone.</em></h2>
                    <p>Set goals that mean something to you. Track the habits that move you forward. Learn from your own data, one weekat a time.</p>
                    <Link to="/register" className="button button-lime">Make it yours <ArrowUpRight size={16} /></Link>
                </div>
                <div className="principles">
                    <div>
                        <span>01</span>
                        <div>
                            <h3>Start where you are</h3>
                            <p>No perfect routine required. Just a place to begin.</p>
                        </div>
                        <Check />
                    </div>
                    <div>
                        <span>01</span>
                        <div>
                            <h3>See the bigger picture</h3>
                            <p>Understand patterns beyond a single workout or meal.</p>
                        </div>
                        <Check />
                    </div>
                    <div>
                        <span>01</span>
                        <div>
                            <h3>Keep what works</h3>
                            <p>Use your progress to make more informed next steps</p>
                        </div>
                        <Check />
                    </div>
                </div>
            </div>
        </section>
        <section className="section-pad faq-preview">
            <div className="container faq-layout">
                <div>
                    <div className="eyebrow">GOOD TO KNOW</div>
                    <h2>Questions? We've got <em>you.</em></h2>
                    <p>New to tracking or just curious? Here's a place to start.</p>
                    <Link to="/help" className="text-link">Visit the help center <ArrowUpRight size={16} /></Link>
                </div>
                <div className="faq-list">{faqs.map((q,a)  => <details key={q}><summary>{q}<span>+</span></summary><p>{a}</p></details>)}</div>
            </div>
        </section>
        <section className="final-cta">
            <div className="container final-cta-inner">
                <div>
                    <div className="eyebrow eyebrow-light">YOUR NEXT CHAPTER STARTS HERE</div>
                    <h2>Make room for <em>progress.</em></h2>
                    <p>Start tracking today. Keep building tomorrow.</p>
                </div>
                <Link to="/register" className="button button-lime">Get started free <ArrowUpRight size={16} /></Link>
            </div>
        </section>
    </>
}