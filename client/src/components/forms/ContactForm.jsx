import {useState} from 'react';
import { ArrowUpRight } from 'lucide-react';
import { submitSupport } from '../../services/api.js';

export default function ContactForm(){
const [form, setForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
});

const [status, setStatus] = useState({
    type: '',
    text: '',
});

const [busy, setBusy] = useState(false);

const update = (e) => {
    setForm({
        ...form,
        [e.target.name]: e.target.value,
    });
};

async function handleSubmit(e) {
    e.preventDefault();

    setBusy(true);
    setStatus({type:'',text:''});

    try{
        const result = await submitSupport(form);

        setStatus({
          type: 'success',
          text: result.message || 'Your message has been submitted.',
        })

        setForm({
            name: '',
            email: '',
            subject: '',
            message: '',
        });
    }catch (err){
        setStatus({
            type: 'error',
            text: err.message || 'Unable to send your message. Please try again.',
        });
    }finally{
        setBusy(false);
    }
}

return (
    <form className='contact-form' onSubmit={handleSubmit}>
        <h2>Send a message</h2>
        <p className='form-subtitle'>Field marked with * are required.</p>
        <div className='form-row'>
            <label htmlFor="">
                Full name *
                <input type="text" name='name' value={form.name} onChange={update} required minLength={2} maxLength={80} placeholder='Your name' />
            </label>
            <label htmlFor="">
                Email address *
                <input type="email" name='email' value={form.email} onChange={update} required placeholder='you@example.com'/>
            </label>
            <label htmlFor="">
                Subject *
                <input type="text" name='subject' value={form.subject} onChange={update} required minLength={3} maxLength={120} placeholder='What can we help with?'/>
            </label>
            <label htmlFor="">
                Message *
                <textarea name="message" value={form.message} onChange={update} required minLength={10} maxLength={3000} rows={6} placeholder='Tell us a little more...' />
            </label>
            <button type='submit' className='button button-dark button-wide' disabled={busy}>{busy ? 'Sending...' : 'Send message'}< ArrowUpRight size={17}/></button>
        </div>
    </form>
)


}