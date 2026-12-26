import React, { useState } from 'react';
import emailjs from 'emailjs-com';
import toast from 'react-hot-toast';

const EMPTY_FORM = { title: '', name: '', email: '', date: '', time: '', message: '' };

const OPENING_TIME = '08:00';
const closingTime = (day) => (day === 0 || day === 6 ? '14:00' : '17:00');

// Local date as YYYY-MM-DD (toISOString would give the UTC date)
const toDateValue = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const getScheduleError = ({ date, time }) => {
  const now = new Date();
  if (date && date < toDateValue(now)) return 'Please choose today or a future date';
  if (date && time) {
    const day = new Date(`${date}T00:00`).getDay();
    if (time < OPENING_TIME || time > closingTime(day)) {
      return `Please choose a time between ${OPENING_TIME} and ${closingTime(day)}`;
    }
    if (new Date(`${date}T${time}`) < now) return 'That time has already passed';
  }
  return null;
};

const inputClass =
  'p-3 border border-gray-300 rounded w-full focus:outline-none focus:ring-2 focus:ring-orange-400';

const DETAILS = [
  {
    icon: '📍',
    title: 'Our Address',
    lines: [{ text: '1143 Blue Crane Drive, Riverside View, Fourways, South Africa' }],
  },
  {
    icon: '⏰',
    title: 'Working Hours',
    lines: [{ text: 'Mon-Fri: 8 AM - 5 PM' }, { text: 'Sat-Sun: 8 AM - 2 PM' }],
  },
  {
    icon: '📞',
    title: 'Contact Us',
    lines: [
      { text: '011 890 9000', href: 'tel:+27118909000' },
      { text: '012 569 5678', href: 'tel:+27125695678' },
    ],
  },
  {
    icon: '✉️',
    title: 'Email Us',
    lines: [
      { text: 'StayEasy@support.com', href: 'mailto:StayEasy@support.com' },
      { text: 'contact@StayEasy.com', href: 'mailto:contact@StayEasy.com' },
    ],
  },
];

const ContactUs = () => {
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [isSending, setIsSending] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title.trim() || !formData.name.trim() || !formData.email.trim()) {
      toast.error('Please fill in all required fields');
      return;
    }

    const scheduleError = getScheduleError(formData);
    if (scheduleError) {
      toast.error(scheduleError);
      return;
    }

    setIsSending(true);
    try {
      // Field names must match your EmailJS template variables
      await emailjs.send('service_rfja9rk', 'template_c1h13ak', formData, '7jPB_pYxf9WgAYAsl');
      toast.success('Message sent successfully!');
      setFormData(EMPTY_FORM);
    } catch (error) {
      console.error('EmailJS Error:', error);
      toast.error('Failed to send message.');
    } finally {
      setIsSending(false);
    }
  };

  const field = (name, label, props = {}) => (
    <label className="block text-sm font-semibold text-gray-700">
      {label}
      <input
        name={name}
        value={formData[name]}
        onChange={handleChange}
        className={`${inputClass} mt-1 font-normal`}
        {...props}
      />
    </label>
  );

  return (
    <div className="text-gray-800">
      <div className="grid lg:grid-cols-2 gap-10 px-4 py-12 sm:px-8 bg-gray-100">
        <div className="space-y-8">
          <h2 className="text-3xl font-semibold">To Know More About StayEasy</h2>
          <div className="space-y-6">
            {DETAILS.map(({ icon, title, lines }) => (
              <div key={title} className="flex items-start gap-4">
                <div aria-hidden="true" className="text-orange-500 text-2xl">{icon}</div>
                <div>
                  <h3 className="font-bold">{title}</h3>
                  {lines.map(({ text, href }) =>
                    href ? (
                      <a key={text} href={href} className="block hover:text-orange-500">{text}</a>
                    ) : (
                      <p key={text}>{text}</p>
                    )
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow-md space-y-4">
          {field('title', 'Subject / Title*', { required: true, maxLength: 150 })}

          <div className="grid md:grid-cols-2 gap-4">
            {field('name', 'Name*', { required: true, autoComplete: 'name' })}
            {field('email', 'Email*', { type: 'email', required: true, autoComplete: 'email' })}
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {field('date', 'Preferred date', { type: 'date', min: toDateValue(new Date()) })}
            {field('time', 'Preferred time', { type: 'time' })}
          </div>

          <label className="block text-sm font-semibold text-gray-700">
            Additional message
            <textarea
              name="message"
              value={formData.message}
              onChange={handleChange}
              rows={4}
              maxLength={2000}
              className={`${inputClass} mt-1 font-normal`}
            />
          </label>

          <button
            type="submit"
            disabled={isSending}
            className="w-full sm:w-auto bg-blue-500 text-white px-8 py-3 rounded hover:bg-blue-600 transition disabled:opacity-60 disabled:cursor-wait"
          >
            {isSending ? 'Sending…' : 'Submit'}
          </button>
        </form>
      </div>

      <div className="w-full h-96">
        <iframe
          title="Map to the StayEasy office"
          src="https://www.google.com/maps?q=1143+Blue+Crane+Drive,+Fourways,+South+Africa&output=embed"
          width="100%"
          height="100%"
          allowFullScreen
          loading="lazy"
          className="border-0"
        />
      </div>
    </div>
  );
};

export default ContactUs;





    
