import { getAllProducts } from '@/lib/sanity';
import AddToCartButton from '@/components/AddToCartButton';
import Image from 'next/image';

// Tell Next.js 16 to revalidate this page or use ISR based on your Sanity setup.
export const revalidate = 60; 

export default async function ProductsPage() {
  const products = await getAllProducts();

  return (
    <div className="min-h-screen bg-[var(--bg-cream)] py-12 px-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-6xl text-center mb-16 text-[var(--ink-black)] tracking-wide" style={{ fontFamily: 'var(--font-bangers)' }}>
          COMIC BOOK INVENTORY
        </h1>

        {(!products || products.length === 0) ? (
          <div className="text-center mt-20">
            <h2 className="text-3xl text-gray-600" style={{ fontFamily: 'var(--font-permanent-marker)' }}>
              NO COMICS FOUND IN THE VAULT!
            </h2>
            <p className="mt-4 font-bold" style={{ fontFamily: 'var(--font-comic-neue)' }}>
              (Check your Sanity Studio and add some products)
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-12">
            {products.map((product) => (
              <div 
                key={product._id} 
                className="bg-white border-[var(--border-thick)] shadow-[var(--shadow-hard-large)] p-6 transform transition duration-300 hover:scale-105"
              >
                {/* Fallback image if Sanity coverImage is missing */}
                <div className="relative w-full h-80 bg-[var(--off-white)] border-[var(--border-med)] flex items-center justify-center overflow-hidden mb-6">
                  {product.coverImages && product.coverImages.length > 0 ? (
                    // We'd ideally use Sanity Image URL builder here, but using placeholder for scaffolding.
                    <div className="text-center text-gray-400 p-4" style={{ fontFamily: 'var(--font-comic-neue)' }}>
                      [Sanity Image Here]<br/>
                      <span className="text-sm text-gray-300">Requires Sanity URL builder</span>
                    </div>
                  ) : (
                    <span className="text-[var(--action-red)] text-2xl" style={{ fontFamily: 'var(--font-bangers)' }}>
                      NO COVER
                    </span>
                  )}
                  {/* Action Word Badge */}
                  <div className="absolute -top-4 -right-4 bg-[var(--panel-yellow)] border-[var(--border-med)] rounded-full w-16 h-16 flex items-center justify-center rotate-12 z-10 shadow-[4px_4px_0px_var(--ink-black)]">
                    <span className="text-xl text-[var(--action-red)]" style={{ fontFamily: 'var(--font-bangers)' }}>POW!</span>
                  </div>
                </div>

                <div className="mb-4">
                  <h2 className="text-2xl text-[var(--ink-black)] leading-tight mb-2" style={{ fontFamily: 'var(--font-bangers)' }}>
                    {product.title}
                  </h2>
                  {product.issueNumber && (
                    <span className="inline-block bg-[var(--sky-blue)] text-[var(--ink-black)] text-sm px-2 py-1 border-[var(--border-med)] font-bold mb-2">
                      ISSUE #{product.issueNumber}
                    </span>
                  )}
                  <p className="text-gray-600 line-clamp-2" style={{ fontFamily: 'var(--font-comic-neue)' }}>
                    {product.description || 'No description available for this epic saga.'}
                  </p>
                </div>

                <div className="flex justify-between items-end mt-6">
                  <p className="text-3xl text-[var(--action-red)]" style={{ fontFamily: 'var(--font-bangers)' }}>
                    R {product.price.toFixed(2)}
                  </p>
                </div>

                <AddToCartButton product={product} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
