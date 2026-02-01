'use client'

import { useState } from 'react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { ConfiguratorOption, LocationPreset, ConfiguratorSlot } from '@/lib/commerce/types'
import { useCart } from '@/lib/cart/store'

interface ConfiguratorClientProps {
  options: ConfiguratorOption[]
  locations: LocationPreset[]
}

type Step = 'vase' | 'napkin' | 'candleholder' | 'location' | 'preview'

const stepLabels: Record<Step, string> = {
  vase: 'Vasen & Blumen',
  napkin: 'Servietten',
  candleholder: 'Kerzenhalter',
  location: 'Location',
  preview: 'Vorschau',
}

const stepOrder: Step[] = ['vase', 'napkin', 'candleholder', 'location', 'preview']

export default function ConfiguratorClient({ options, locations }: ConfiguratorClientProps) {
  const router = useRouter()
  const setConfiguredSet = useCart((state) => state.setConfiguredSet)

  const [currentStep, setCurrentStep] = useState<Step>('vase')
  const [selections, setSelections] = useState<{
    vaseOptionId: string | null
    napkinOptionId: string | null
    candleholderOptionId: string | null
  }>({
    vaseOptionId: null,
    napkinOptionId: null,
    candleholderOptionId: null,
  })
  const [location, setLocation] = useState<{
    type: 'preset' | 'upload'
    presetId?: string
    uploadPath?: string
  } | null>(null)
  const [uploadedFile, setUploadedFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const currentStepIndex = stepOrder.indexOf(currentStep)

  const getOptionsBySlot = (slot: ConfiguratorSlot) => options.filter((o) => o.slot === slot)

  const handleSelectOption = (slot: ConfiguratorSlot, optionId: string) => {
    setSelections((prev) => ({
      ...prev,
      [`${slot}OptionId`]: optionId,
    }))
  }

  const handleSelectPreset = (presetId: string) => {
    setLocation({ type: 'preset', presetId })
    setUploadedFile(null)
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Validate file
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Bitte nur JPG, PNG oder WebP Bilder hochladen.')
      return
    }

    if (file.size > 8 * 1024 * 1024) {
      setError('Datei ist zu groß. Maximum 8MB.')
      return
    }

    setUploadedFile(file)
    setLocation({ type: 'upload' })
    setError(null)
  }

  const handleGeneratePreview = async () => {
    if (
      !selections.vaseOptionId ||
      !selections.napkinOptionId ||
      !selections.candleholderOptionId ||
      !location
    ) {
      setError('Bitte alle Optionen auswählen.')
      return
    }

    setIsGenerating(true)
    setError(null)

    try {
      // First, upload custom location if needed
      let uploadPath: string | undefined
      if (location.type === 'upload' && uploadedFile) {
        const presignRes = await fetch('/api/uploads/presign', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            filename: uploadedFile.name,
            contentType: uploadedFile.type,
          }),
        })

        if (!presignRes.ok) {
          throw new Error('Upload konnte nicht vorbereitet werden.')
        }

        const { uploadUrl, path } = await presignRes.json()
        uploadPath = path

        // Upload file
        await fetch(uploadUrl, {
          method: 'PUT',
          headers: { 'Content-Type': uploadedFile.type },
          body: uploadedFile,
        })

        setLocation((prev) => (prev ? { ...prev, uploadPath: path } : null))
      }

      // Generate preview
      const previewRes = await fetch('/api/preview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          selections: {
            vaseOptionId: selections.vaseOptionId,
            napkinOptionId: selections.napkinOptionId,
            candleholderOptionId: selections.candleholderOptionId,
          },
          location:
            location.type === 'preset'
              ? { type: 'preset', presetId: location.presetId }
              : { type: 'upload', uploadPath: uploadPath || location.uploadPath },
        }),
      })

      if (!previewRes.ok) {
        const data = await previewRes.json()
        if (previewRes.status === 429) {
          throw new Error(
            data.message || 'Du hast das Limit für Vorschauen erreicht. Versuche es morgen wieder.'
          )
        }
        throw new Error(data.message || 'Vorschau konnte nicht generiert werden.')
      }

      const { previewUrl: generatedUrl } = await previewRes.json()
      setPreviewUrl(generatedUrl)
      setCurrentStep('preview')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ein Fehler ist aufgetreten.')
    } finally {
      setIsGenerating(false)
    }
  }

  const handleAddToCart = () => {
    if (
      !selections.vaseOptionId ||
      !selections.napkinOptionId ||
      !selections.candleholderOptionId ||
      !location
    ) {
      return
    }

    setConfiguredSet({
      type: 'configured_set',
      selections: {
        vaseOptionId: selections.vaseOptionId,
        napkinOptionId: selections.napkinOptionId,
        candleholderOptionId: selections.candleholderOptionId,
      },
      location: location,
      previewUrl: previewUrl || undefined,
    })

    router.push('/anfrage')
  }

  const canProceed = () => {
    if (currentStep === 'vase') return !!selections.vaseOptionId
    if (currentStep === 'napkin') return !!selections.napkinOptionId
    if (currentStep === 'candleholder') return !!selections.candleholderOptionId
    if (currentStep === 'location') return !!location
    return true
  }

  const goToStep = (step: Step) => {
    setCurrentStep(step)
  }

  const nextStep = () => {
    const idx = stepOrder.indexOf(currentStep)
    if (idx < stepOrder.length - 1) {
      setCurrentStep(stepOrder[idx + 1])
    }
  }

  const prevStep = () => {
    const idx = stepOrder.indexOf(currentStep)
    if (idx > 0) {
      setCurrentStep(stepOrder[idx - 1])
    }
  }

  return (
    <div className="container-custom py-12 md:py-20">
      {/* Progress Steps */}
      <div className="mb-12">
        <div className="flex items-center justify-center gap-2 md:gap-4 flex-wrap">
          {stepOrder.map((step, idx) => (
            <button
              key={step}
              onClick={() => goToStep(step)}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-colors
                ${
                  currentStep === step
                    ? 'bg-charcoal text-white'
                    : idx < currentStepIndex
                      ? 'bg-warm-gray text-charcoal'
                      : 'bg-gray-100 text-muted-gray'
                }`}
            >
              <span className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center">
                {idx + 1}
              </span>
              <span className="hidden md:inline">{stepLabels[step]}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div className="mb-8 p-4 bg-red-50 border border-red-200 rounded-card text-red-700 text-center">
          {error}
        </div>
      )}

      {/* Step Content */}
      <div className="max-w-4xl mx-auto">
        {/* Selection Steps */}
        {(currentStep === 'vase' || currentStep === 'napkin' || currentStep === 'candleholder') && (
          <div>
            <h2 className="text-center text-charcoal mb-8">
              {currentStep === 'vase' && 'Wähle deine Vasen & Blumen'}
              {currentStep === 'napkin' && 'Wähle deine Servietten'}
              {currentStep === 'candleholder' && 'Wähle deine Kerzenhalter'}
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {getOptionsBySlot(currentStep).map((option) => {
                const isSelected = selections[`${currentStep}OptionId`] === option.id
                return (
                  <button
                    key={option.id}
                    onClick={() => handleSelectOption(currentStep, option.id)}
                    className={`card p-4 transition-all ${
                      isSelected ? 'ring-4 ring-charcoal ring-offset-2' : ''
                    }`}
                  >
                    <div className="relative aspect-square mb-4 rounded-lg overflow-hidden">
                      <Image
                        src={option.image.url}
                        alt={option.image.alt || option.title}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <h3 className="text-lg font-semibold text-charcoal text-center">
                      {option.title}
                    </h3>
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {/* Location Step */}
        {currentStep === 'location' && (
          <div>
            <h2 className="text-center text-charcoal mb-8">Wähle deine Location</h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              {locations.map((preset) => {
                const isSelected = location?.type === 'preset' && location.presetId === preset.id
                return (
                  <button
                    key={preset.id}
                    onClick={() => handleSelectPreset(preset.id)}
                    className={`card p-4 transition-all ${
                      isSelected ? 'ring-4 ring-charcoal ring-offset-2' : ''
                    }`}
                  >
                    <div className="relative aspect-video mb-4 rounded-lg overflow-hidden">
                      <Image
                        src={preset.image.url}
                        alt={preset.image.alt || preset.title}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <h3 className="text-lg font-semibold text-charcoal text-center">
                      {preset.title}
                    </h3>
                  </button>
                )
              })}
            </div>

            {/* Custom Upload */}
            <div className="border-t border-gray-200 pt-8">
              <h3 className="text-xl font-semibold text-charcoal mb-4 text-center">
                Oder lade ein Bild deiner Location hoch
              </h3>
              <div className="flex justify-center">
                <label
                  className={`btn-secondary cursor-pointer ${location?.type === 'upload' && uploadedFile ? 'ring-4 ring-charcoal ring-offset-2' : ''}`}
                >
                  {uploadedFile ? uploadedFile.name : 'Bild auswählen'}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={handleFileUpload}
                  />
                </label>
              </div>
            </div>
          </div>
        )}

        {/* Preview Step */}
        {currentStep === 'preview' && (
          <div className="text-center">
            {previewUrl ? (
              <>
                <h2 className="text-charcoal mb-8">Deine Tischdeko-Vorschau</h2>
                <div className="relative aspect-video max-w-2xl mx-auto rounded-card overflow-hidden shadow-card mb-8">
                  <Image src={previewUrl} alt="Tischdeko Vorschau" fill className="object-cover" />
                </div>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <button
                    onClick={handleGeneratePreview}
                    className="btn-secondary"
                    disabled={isGenerating}
                  >
                    Neu generieren
                  </button>
                  <button onClick={handleAddToCart} className="btn-primary">
                    Zur Anfrage hinzufügen
                  </button>
                </div>
              </>
            ) : (
              <div className="py-12">
                <h2 className="text-charcoal mb-8">Vorschau generieren</h2>
                <p className="text-muted-gray mb-8">
                  Klicke auf den Button, um deine personalisierte Tischdeko-Vorschau zu erstellen.
                </p>
                <button
                  onClick={handleGeneratePreview}
                  disabled={isGenerating}
                  className="btn-primary"
                >
                  {isGenerating ? (
                    <span className="flex items-center gap-2">
                      <LoadingSpinner />
                      Vorschau wird erstellt...
                    </span>
                  ) : (
                    'Vorschau erstellen'
                  )}
                </button>
              </div>
            )}
          </div>
        )}

        {/* Navigation Buttons */}
        {currentStep !== 'preview' && (
          <div className="flex justify-between mt-12">
            <button
              onClick={prevStep}
              disabled={currentStepIndex === 0}
              className="btn-secondary disabled:opacity-50"
            >
              ← Zurück
            </button>

            {currentStep === 'location' ? (
              <button
                onClick={handleGeneratePreview}
                disabled={!canProceed() || isGenerating}
                className="btn-primary"
              >
                {isGenerating ? (
                  <span className="flex items-center gap-2">
                    <LoadingSpinner />
                    Wird erstellt...
                  </span>
                ) : (
                  'Vorschau generieren'
                )}
              </button>
            ) : (
              <button
                onClick={nextStep}
                disabled={!canProceed()}
                className="btn-primary disabled:opacity-50"
              >
                Weiter →
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

function LoadingSpinner() {
  return (
    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
        fill="none"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      />
    </svg>
  )
}
