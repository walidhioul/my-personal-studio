import { useLanguage } from "@/i18n/LanguageContext";

const WhyChooseSection = () => {
  const { t } = useLanguage();

  return (
    <section className="py-20" id="about">
      <div className="container mx-auto px-4 text-center">
        <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-14">{t.why.title}</h2>
        <div className="grid auto-rows-fr grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {t.why.features.map(({ emoji, title, desc }) => (
            <div key={title} className="bg-card border border-border rounded-xl p-6 text-start hover:shadow-lg transition-shadow">
              <div aria-hidden="true" className="w-12 h-12 rounded-lg bg-accent flex items-center justify-center mb-4 text-2xl">
                {emoji}
              </div>
              <h3 className="font-semibold text-foreground mb-2">{title}</h3>
              <p className="text-sm text-muted-foreground">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default WhyChooseSection;
