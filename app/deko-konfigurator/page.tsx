import { getCommerceAdapter } from '@/lib/commerce'
import ConfiguratorClient from '@/components/ConfiguratorClient'

export default async function ConfiguratorPage() {
  const adapter = getCommerceAdapter()
  const [options, locations] = await Promise.all([
    adapter.listConfiguratorOptions(),
    adapter.listLocationPresets(),
  ])

  return (
    <>
      {/* Header */}
      <section className="section-beige py-12 md:py-16">
        <div className="container-custom text-center">
          <h1 className="text-charcoal mb-4">Tischdeko Konfigurator</h1>
          <p className="text-xl text-muted-gray max-w-2xl mx-auto">
            Stelle dir deine perfekte Tischdekoration zusammen und sieh sie direkt in deiner
            Location – powered by KI.
          </p>
        </div>
      </section>

      {/* Configurator */}
      <ConfiguratorClient options={options} locations={locations} />
    </>
  )
}
