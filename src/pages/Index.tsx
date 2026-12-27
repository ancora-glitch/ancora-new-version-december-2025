import { ProductImage } from "@/components/ProductImage";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { GuideCard } from "@/components/GuideCard";
import { useActiveWeeklyEdit } from "@/hooks/useWeeklyEdits";
import { formatPrice } from "@/hooks/useProducts";
import { useMergedStories } from "@/hooks/useMergedStories";
import heroAsset from "@/assets/hero-9.jpg.asset.json";
const heroImage = heroAsset.url;

const Index = () => {
  const navigate = useNavigate();
  const {
    data: activeEdit,
    isLoading
  } = useActiveWeeklyEdit();
  const {
    stories: mergedStories,
    isLoading: storiesLoading
  } = useMergedStories(6);
  return <div className="min-h-screen bg-background">
      <Header />
      
      {/* Main content with padding for fixed header */}
      <main className="pt-16">
        {/* Hero Section */}
        <section className="relative w-full h-[40vh] min-h-[300px] md:h-auto md:min-h-0 md:aspect-[1920/409]">
          <img alt="Close-up of thick textured paint in warm rust, terracotta and slate tones" fetchPriority="high" width={1920} height={409} className="absolute inset-0 w-full h-full object-cover [object-position:0%_50%] md:[object-position:50%_50%]" src={heroImage} />
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-black/20 to-transparent" />
          <div className="absolute inset-0 flex items-end md:items-center justify-center px-4 md:px-8 pb-2 md:pb-0">
            <div className="relative w-fit max-w-full rounded-lg px-4 py-4 text-center mx-auto md:px-6">
              <div aria-hidden className="pointer-events-none absolute -inset-x-8 -inset-y-6 -z-10 rounded-[50%] bg-black/40 blur-2xl"></div>
              <h1 className="text-3xl md:text-4xl lg:text-5xl mb-2 md:mb-3 leading-tight text-white font-serif text-center whitespace-nowrap">
                Fashion worth finding
              </h1>
              <p className="text-sm md:text-lg lg:text-xl mb-3 md:mb-5 leading-relaxed text-white/90 text-center">A new way to shop second hand</p>
              <div className="flex flex-row gap-2 sm:gap-4 justify-center">
                <Button className="font-medium text-xs md:text-sm tracking-wide px-4 md:px-8 py-2 md:py-4 h-auto" onClick={() => navigate('/shop')}>
                  New Arrivals
                </Button>
                <Button className="font-medium text-xs md:text-sm tracking-wide px-4 md:px-8 py-2 md:py-4 h-auto" onClick={() => navigate('/shop?sort=popularity')}>
                  Most Popular
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* This Week's Edit Section */}
        <section className="px-4 md:px-8 lg:px-12 bg-secondary/40 pt-[50px] lg:pt-[80px] pb-20">
          <Link to="/this-weeks-edit" className="block text-center mb-4 hover:opacity-80 transition-opacity">
            <span className="block text-base font-serif text-primary/70 mb-2 md:text-[1.35rem]">This Week's Edit</span>
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-normal">
              {activeEdit?.title || "This week's edit"}
            </h2>
          </Link>
          <p className="text-center text-primary mb-14 md:mb-16 md:text-lg text-xs">
            {activeEdit?.short_intro || "Curated second hand pieces, selected exclusively."}
          </p>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 md:gap-6 lg:gap-8 max-w-7xl mx-auto">
            {isLoading ? <p className="col-span-full text-center text-muted-foreground">Loading products...</p> : activeEdit?.products && activeEdit.products.length > 0 ? activeEdit.products.slice(0, 4).map((product: any) => <Link key={product.id} to={`/product/${product.slug || product.id}`} state={{ from: "/" }} className="group block bg-card overflow-hidden border border-border/20 hover:border-border/40 hover:bg-secondary/10 transition-all duration-300 min-h-[44px]" aria-label={`View ${product.brand} ${product.name}`}>
                  <div className="relative aspect-[4/5] overflow-hidden bg-secondary/30">
                    <ProductImage src={product.image} fallbackSources={Array.isArray(product.additional_images) ? product.additional_images as string[] : []} alt={product.name} loading="lazy" width={400} height={500} className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105" />
                    <div className="absolute inset-0 bg-primary/0 group-hover:bg-primary/10 transition-colors duration-300" />
                  </div>
                  <div className="p-4 space-y-1.5">
                    <span className="text-xs font-semibold uppercase tracking-widest text-foreground">
                      {product.brand}
                    </span>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {product.name}{product.size && <>, size: {product.size}</>}
                    </p>
                    <p className="text-base font-semibold text-foreground pt-1">
                      {formatPrice(product.price)}
                    </p>
                  </div>
                </Link>) : <p className="col-span-full text-center text-muted-foreground">No products available</p>}
          </div>
          <div className="text-center mt-20">
            <Button variant="outline" className="px-10 py-4 h-auto uppercase tracking-wide" onClick={() => navigate('/this-weeks-edit')}>
              View all
            </Button>
          </div>
        </section>

        {/* Stories Section */}
        <section className="px-4 md:px-8 lg:px-12 bg-primary pt-20 md:pt-20 lg:pt-20 pb-20 md:pb-28 lg:pb-32">
          <Link to="/stories" className="block text-center mb-14 md:mb-16 hover:opacity-80 transition-opacity">
            <h2 className="text-2xl md:text-3xl lg:text-4xl text-primary-foreground font-normal">Stories</h2>
          </Link>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-5 md:gap-7 lg:gap-8 max-w-7xl mx-auto">
            {storiesLoading ? <p className="col-span-full text-center text-primary-foreground/70">Loading stories...</p> : mergedStories.length > 0 ? mergedStories.map(story => <GuideCard key={story.id} image={story.image || ""} title={story.title} href={story.href} focalPoint={story.focalPoint} external={story.external} />) : <p className="col-span-full text-center text-primary-foreground/70">No stories available</p>}
          </div>
        </section>

        {/* Sourcing Teaser */}
        <section className="px-6 md:px-12 lg:px-24 py-20 md:py-28 bg-secondary/40">
          <div className="max-w-[700px] mx-auto text-center">
            <h2 className="font-serif text-primary text-3xl md:text-4xl lg:text-5xl leading-tight mb-6">
              Can't find it? We'll find it for you.
            </h2>
            <p className="text-base md:text-lg leading-relaxed text-foreground/80 mb-10 max-w-[520px] mx-auto">
              Our sourcing service tracks down the pieces you can't stop thinking about — from private sellers, archives, and platforms around the world.
            </p>
            <Link
              to="/sourcing"
              className="inline-block text-sm font-medium uppercase tracking-[0.12em] text-primary border border-primary px-8 py-3.5 hover:bg-primary hover:text-primary-foreground transition-colors duration-200"
            >
              Tell us what you're looking for
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>;
};
export default Index;