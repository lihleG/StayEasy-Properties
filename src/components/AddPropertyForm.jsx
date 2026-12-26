import React, { useState } from 'react';
import toast from 'react-hot-toast';

// Keep this the same as in AboutSection (ideally an environment variable)
const API_URL = 'http://localhost:5000';

const CATEGORIES = ['Residential', 'Commercial'];

const EMPTY_FORM = {
  title: '',
  description: '',
  price: '',
  location: '',
  category: '',
  image: '',
};

const inputClass =
  'w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-gray-800 focus:outline-none focus:ring-2 focus:ring-sky-600';

const Field = ({ label, id, children }) => (
  <div>
    <label htmlFor={id} className="mb-1 block text-sm font-semibold text-gray-700">
      {label}
    </label>
    {children}
  </div>
);

const AddPropertyForm = () => {
  const [form, setForm] = useState(EMPTY_FORM);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const property = {
      title: form.title.trim(),
      description: form.description.trim(),
      price: Number(form.price),
      location: form.location.trim(),
      category: form.category,
      image: form.image.trim(),
    };

    // "required" still accepts a field that contains only spaces
    if (!property.title || !property.description || !property.location) {
      toast.error('Please fill in all required fields');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch(`${API_URL}/api/properties`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(property),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        toast.error(data?.message || 'Failed to add property');
        return;
      }

      toast.success('Property added!');
      setForm(EMPTY_FORM);
    } catch (error) {
      console.error('Add property failed:', error);
      toast.error("Couldn't reach the server. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto max-w-2xl rounded-2xl border border-gray-100 bg-white p-6 shadow-xl sm:p-8"
    >
      <h2 className="text-2xl font-bold text-gray-800">Add Property</h2>
      <div className="mt-3 mb-6 h-1 w-16 rounded-full bg-sky-600" />

      <fieldset disabled={isSubmitting} className="space-y-4">
        <Field label="Title" id="title">
          <input id="title" name="title" value={form.title} onChange={handleChange} required maxLength={100} placeholder="e.g. 3-bedroom family home" className={inputClass} />
        </Field>

        <Field label="Description" id="description">
          <textarea id="description" name="description" value={form.description} onChange={handleChange} required rows={4} maxLength={2000} placeholder="What makes this property special?" className={inputClass} />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Price (R)" id="price">
            <input id="price" name="price" type="number" min="1" step="any" inputMode="decimal" value={form.price} onChange={handleChange} required placeholder="e.g. 1850000" className={inputClass} />
          </Field>

          <Field label="Category" id="category">
            <select id="category" name="category" value={form.category} onChange={handleChange} required className={inputClass}>
              <option value="">Choose category</option>
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </Field>
        </div>

        <Field label="Location" id="location">
          <input id="location" name="location" value={form.location} onChange={handleChange} required maxLength={120} placeholder="Suburb, city" className={inputClass} />
        </Field>

        <Field label="Image link (optional)" id="image">
          <input id="image" name="image" type="url" value={form.image} onChange={handleChange} placeholder="https://..." className={inputClass} />
        </Field>

        <button
          type="submit"
          className="w-full rounded-lg bg-sky-600 px-6 py-3 font-semibold text-white transition duration-300 hover:bg-sky-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-60"
        >
          {isSubmitting ? 'Adding…' : 'Add Property'}
        </button>
      </fieldset>
    </form>
  );
};

export default AddPropertyForm;
