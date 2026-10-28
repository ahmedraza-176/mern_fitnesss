import { ArrowUpRight, ChevronDown, Search } from 'lucide-react';
import {useMemo, useState} from 'react';
import {Link} from 'react-router-dom';


const articles=[
 ['Getting started','How do I get started?','Create an account, verify your email, then set up your profile and choose a goal that feels realistic for you.'],
 ['Workouts','Can I create my own workout routine?','The planned workout experience supports routines, exercises, sets, reps, weights, notes, and workout history.'],
 ['Nutrition','What nutrition information can I record?','Meal entries can include meal type, food, serving quantity, calories, protein, carbohydrates, and fats. Values depend on the food data you enter or select.'],
 ['Progress','Can I track weight and measurements?','The progress area is designed for historical body weight, measurements, and performance metrics so you can review trends over time.'],
 ['Privacy','Can I export or delete my data?','Account privacy controls are planned to include data export and account deletion. Contact support if you need help with an account request.'],
 ['AI Coach','Does the AI Coach replace a trainer or doctor?','No. AI-generated suggestions are informational and should not replace qualified medical advice or individualized professional coaching.'],
 ['Account','I forgot my password. What should I do?','Use the Forgot password link on the login page. In this starter, the API creates a reset token; real email delivery must be configured before production.'],
 ['Support','How do I report a problem?','Use the contact form to describe the issue and include the page or action where it happened. A support ticket will be saved by the backend.']
];

export default function Help() {
    const [query, setQuery] = useState('');
    const [category, setCategory] = useState('All topics');
    const categories = ['All topics','Getting started','Workouts','Nutrition','Progress','Privacy','AI Coach','Account','Support']
    const filtered = useMemo(() => articles.filter( a => (
        category === 'All topics' || a [0] === category) && a.slice(0,3).join(' ').toLowerCase().includes(query.toLowerCase())),
        [query,category]);


    return <>
    <section className='help-hero'>
        <div className='container narrow'>
            <div className='eyebrow'>ELEVFIT HELP CENTER</div>
            <h1>How can we <em>help?</em></h1>
            <p>Find answers, learn the basics, and get back to your routine.</p>
            <label className='help-search'><Search size={19} />
                <input type="text" value={query} onChange={e=> setQuery(e.target.value)} placeholder='Search hel articles...' aria-label='Search help articles'/>
            </label>
        </div>
    </section>
    <section className='section-pad'>
        <div className='container help-content'>
            <aside className='help-categories'>
                <strong>Browse by topic</strong>
                {categories.map(c=>
                    <button key={c} className={category === c ? 'category-active': ''} onClick={() => setCategory(c)}>{c}</button>
                )}
            </aside>
            <div className='help-results'>
                <div className='results-heading'>
                    <h2>Frequently asked questions</h2>
                    <span>{filtered.length} articles</span>
                </div>
                {filtered.map(([cat,q,a]) => 
                  <details className='help-article' key={q}>
                     <summary>
                        <span><small>{cat}</small>{q}</span>
                        <ChevronDown size={18} />
                     </summary>
                     <p>{a}</p>
                 </details>
                )}
                {filtered.length === 0 && 
                    <div className='empty-state'>
                        <Search size={25} />
                        <h3>No article found</h3>
                        <p>Try another search term or select a different topic.</p>
                        <button className='button button-dark' onClick={() => {setQuery('');setCategory('All topics')}}>Clear filters</button>
                    </div>                
                }
                <div className='support-callout'>
                    <div>
                        <h3>Still need a hand?</h3>
                        <p>Tell us what's happening and our support team can take a look.</p>
                    </div>
                    <Link to='/contact' className='button button-dark'>Contact Support <ArrowUpRight size={16} /></Link>
                </div>
            </div>
        </div>
    </section>
    </>    
}