interface Source {
  name: string;
}

interface Article {
  title: string;
  description: string | null;
  url: string;
  urlToImage: string | null;
  publishedAt: string;
  source: Source;
}

interface NewsResponse {
  articles: Article[];
}

const formatDate = (dateString: string): string => {
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

async function fetchNews(country: string) {
  try {
    const response = await fetch(
      `https://newsapi.org/v2/top-headlines?country=${country}&apiKey=5d5446192eeb45b795e163c7ad13f4a8`,
      { cache: "no-store" } // Disable caching to get fresh data
    );
    
    if (!response.ok) {
      throw new Error(`Failed to fetch news: ${response.status}`);
    }
    
    const data: NewsResponse = await response.json();
    return data.articles;
  } catch (error) {
    console.error("Error fetching news:", error);
    return [];
  }
}

// Define countries here
const countries = [
  { code: "us", name: "United States" },
  { code: "gb", name: "United Kingdom" },
  { code: "in", name: "India" },
];

export default async function Home({ searchParams }: { searchParams?: { country?: string } }) {
  const selectedCountry = searchParams?.country || "us";
  const articles = await fetchNews(selectedCountry);

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-center text-gray-900 mb-8">Top Headlines</h1>
        
        <div className="flex flex-col sm:flex-row gap-4 mb-8 justify-center items-center">
          <form className="w-full max-w-xs" action="" method="GET">
            <select
              name="country"
              defaultValue={selectedCountry}
              className="border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 w-full"
              id="country-select"
            >
              {countries.map((country) => (
                <option key={country.code} value={country.code}>
                  {country.name}
                </option>
              ))}
            </select>
            <button type="submit" className="sr-only">Change country</button>
          </form>
          <script dangerouslySetInnerHTML={{__html: `
            document.getElementById('country-select')?.addEventListener('change', function() {
              this.form.submit();
            });
          `}} />
        </div>

        {articles.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {articles.map((article, index) => (
              <a
                key={index}
                href={article.url}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300 block"
              >
                <div className="aspect-video bg-gray-200 overflow-hidden">
                  {article.urlToImage ? (
                    <img
                      src={article.urlToImage}
                      alt={article.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                      <span className="text-gray-500 text-sm">No image available</span>
                    </div>
                  )}
                </div>
                
                <div className="p-5">
                  <h2 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">
                    {article.title}
                  </h2>
                  
                  {article.description && (
                    <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                      {article.description}
                    </p>
                  )}
                  
                  <div className="flex justify-between items-center text-xs text-gray-500">
                    <span className="font-medium bg-gray-100 px-2 py-1 rounded">
                      {article.source.name}
                    </span>
                    <span>{formatDate(article.publishedAt)}</span>
                  </div>
                </div>
              </a>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-gray-500">
              No articles found for the selected country
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
