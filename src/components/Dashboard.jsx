import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_URL } from '../config';

const MAX_IMAGE_MB = 5;
// Must match the categories in the backend's Property model
const CATEGORIES = [
  'Apartment', 'Villa', 'House', 'Penthouse', 'Mansion', 'Bungalow',
  'Condo', 'Chalet', 'Homestay', 'Commercial', 'Warehouse',
];

const EMPTY_FORM = {
  title: '',
  description: '',
  location: '',
  price: '',
  category: '',
  purpose: 'sale',
  image: null,
};

const inputClass =
  'w-full p-3 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-400';

const Field = ({ label, id, children }) => (
  <div>
    <label htmlFor={id} className="block text-sm font-semibold mb-1">{label}</label>
    {children}
  </div>
);

const Dashboard = () => {
  const [form, setForm] = useState(EMPTY_FORM);
  const [message, setMessage] = useState(null); // { type: 'success' | 'error', text }
  const [preview, setPreview] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInput = useRef(null);
  const navigate = useNavigate();

  // Preview the chosen image, and free the memory when it changes
  useEffect(() => {
    if (!form.image) {
      setPreview('');
      return undefined;
    }
    const url = URL.createObjectURL(form.image);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [form.image]);

  const showError = (text) => setMessage({ type: 'error', text });

  const logout = () => {
    localStorage.removeItem('token');
    navigate('/admin/login', { replace: true });
  };

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setMessage(null);

    if (name !== 'image') {
      setForm((prev) => ({ ...prev, [name]: value }));
      return;
    }

    const file = files[0] || null;
    if (file && (!file.type.startsWith('image/') || file.size > MAX_IMAGE_MB * 1024 * 1024)) {
      e.target.value = '';
      showError(`Please choose an image smaller than ${MAX_IMAGE_MB} MB.`);
      setForm((prev) => ({ ...prev, image: null }));
      return;
    }
    setForm((prev) => ({ ...prev, image: file }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const complete = Object.values(form).every((value) =>
      typeof value === 'string' ? value.trim() : value
    );
    if (!complete) return showError('Please fill in all fields.');
    if (!(Number(form.price) > 0)) return showError('Price must be more than zero.');

    // FormData is needed to send a file. The browser sets the Content-Type.
    const body = new FormData();
    Object.entries(form).forEach(([key, value]) =>
      body.append(key, typeof value === 'string' ? value.trim() : value)
    );

    setIsSubmitting(true);
    setMessage(null);
    try {
      const res = await fetch(`${API_URL}/api/properties`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        body,
      });

      if (res.status === 401) return logout();

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        return showError(data?.message || 'The listing could not be saved.');
      }

      setMessage({ type: 'success', text: '✅ Property listing submitted successfully!' });
      setForm(EMPTY_FORM);
      if (fileInput.current) fileInput.current.value = '';
    } catch (error) {
      console.error('Listing upload failed:', error);
      showError("Couldn't reach the server. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-gray-100 min-h-screen px-4 py-8 sm:px-8 text-gray-800">
      <div className="max-w-3xl mx-auto bg-white shadow-lg rounded-lg p-6 sm:p-8">
        <div className="flex items-center justify-between gap-4 mb-6">
          <h2 className="text-2xl font-bold text-blue-600">Add New Property</h2>
          <button type="button" onClick={logout} className="text-sm font-semibold text-blue-600 hover:underline">
            Log out
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <fieldset disabled={isSubmitting} className="space-y-6">
            <Field label="Title" id="title">
              <input id="title" name="title" value={form.title} onChange={handleChange} className={inputClass} placeholder="e.g. Modern Villa in Sandton" />
            </Field>

            <Field label="Description" id="description">
              <textarea id="description" name="description" value={form.description} onChange={handleChange} rows={4} className={inputClass} placeholder="Describe the property..." />
            </Field>

            <div className="grid md:grid-cols-2 gap-4">
              <Field label="Location" id="location">
                <input id="location" name="location" value={form.location} onChange={handleChange} className={inputClass} placeholder="e.g. Fourways, Cape Town, Durban" />
              </Field>
              <Field label={form.purpose === 'rent' ? 'Monthly rent (ZAR)' : 'Price (ZAR)'} id="price">
                <input id="price" name="price" type="number" min="1" value={form.price} onChange={handleChange} className={inputClass} placeholder={form.purpose === 'rent' ? 'e.g. 12000' : 'e.g. 1500000'} />
              </Field>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <Field label="Property Type" id="category">
                <select id="category" name="category" value={form.category} onChange={handleChange} className={inputClass}>
                  <option value="">Select type</option>
                  {CATEGORIES.map((category) => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
              </Field>
              <Field label="Purpose" id="purpose">
                <select id="purpose" name="purpose" value={form.purpose} onChange={handleChange} className={inputClass}>
                  <option value="sale">For Sale</option>
                  <option value="rent">For Rent</option>
                </select>
              </Field>
            </div>

            <Field label={`Upload Image (max ${MAX_IMAGE_MB} MB)`} id="image">
              <input ref={fileInput} id="image" name="image" type="file" accept="image/*" onChange={handleChange} className="w-full border border-gray-300 p-2 rounded bg-white" />
              {preview && (
                <img src={preview} alt="Selected property preview" className="mt-3 h-48 w-full rounded object-cover" />
              )}
            </Field>

            {message && (
              <div
                role={message.type === 'error' ? 'alert' : 'status'}
                className={`px-4 py-3 rounded border ${
                  message.type === 'error'
                    ? 'bg-red-50 text-red-700 border-red-200'
                    : 'bg-blue-100 text-blue-700 border-blue-300'
                }`}
              >
                {message.text}
              </div>
            )}

            <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded transition disabled:opacity-60 disabled:cursor-wait">
              {isSubmitting ? 'Submitting…' : 'Submit Listing'}
            </button>
          </fieldset>
        </form>
      </div>
    </div>
  );
};

export default Dashboard;
