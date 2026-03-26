import { useState } from "react";

const ReviewForm = ({ onSubmit, isSubmitting }) => {
  const [form, setForm] = useState({
    rating: 5,
    title: "",
    comment: "",
  });

  const handleChange = (key, value) => {
    setForm((current) => ({
      ...current,
      [key]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    await onSubmit({
      ...form,
      rating: Number(form.rating),
    });
    setForm({
      rating: 5,
      title: "",
      comment: "",
    });
  };

  return (
    <form className="card space-y-4 p-5" onSubmit={handleSubmit}>
      <div className="grid gap-4 md:grid-cols-2">
        <label>
          <span className="mb-2 block text-sm font-semibold">Rating</span>
          <select className="input" value={form.rating} onChange={(event) => handleChange("rating", event.target.value)}>
            {[5, 4, 3, 2, 1].map((rating) => (
              <option key={rating} value={rating}>
                {rating} star{rating > 1 ? "s" : ""}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="mb-2 block text-sm font-semibold">Title</span>
          <input
            className="input"
            placeholder="Short summary"
            value={form.title}
            onChange={(event) => handleChange("title", event.target.value)}
          />
        </label>
      </div>
      <label className="block">
        <span className="mb-2 block text-sm font-semibold">Feedback</span>
        <textarea
          className="input min-h-32"
          placeholder="Share the fit, quality, and delivery experience."
          value={form.comment}
          onChange={(event) => handleChange("comment", event.target.value)}
        />
      </label>
      <button className="btn-primary" disabled={isSubmitting} type="submit">
        {isSubmitting ? "Saving..." : "Submit review"}
      </button>
    </form>
  );
};

export default ReviewForm;

