import { useState } from "react";

const ArticleForm = ({ addArticle }) => {
  const [article, setArticle] = useState({
    name: "",
    description: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;

    setArticle((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!article.name.trim() || !article.description.trim()) {
      alert("Please fill in all the fields.");
      return;
    }

    addArticle(article);

    setArticle({
      name: "",
      description: "",
    });
  };

  return (
    <div className="max-w-2xl mx-auto bg-white shadow-lg rounded-xl p-8 mt-10">
      <h2 className="text-3xl font-bold text-center text-blue-700 mb-6">
        Add New Article
      </h2>

      <form onSubmit={handleSubmit} className="space-y-6">

        {/* Article Name */}
        <div>
          <label className="block text-gray-700 font-semibold mb-2">
            Article Name
          </label>

          <input
            type="text"
            name="name"
            value={article.name}
            onChange={handleChange}
            placeholder="Enter article name"
            className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Description */}
        <div>
          <label className="block text-gray-700 font-semibold mb-2">
            Description
          </label>

          <textarea
            name="description"
            rows="5"
            value={article.description}
            onChange={handleChange}
            placeholder="Enter article description"
            className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
          ></textarea>
        </div>

        {/* Button */}
        <div className="text-center">
          <button
            type="submit"
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-8 py-3 rounded-lg transition duration-300"
          >
            Save Article
          </button>
        </div>

      </form>
    </div>
  );
};

export default ArticleForm;