import { useState } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { KanbanBoard } from './components/KanbanBoard.tsx'
import { IdeaSidebar } from './components/IdeaSidebar.tsx'
import { IdeaDetailView } from './components/IdeaDetailView.tsx'
import { IdeaFormModal } from './components/IdeaFormModal.tsx'
import { ToastProvider } from './components/Toast.tsx'
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts'

const queryClient = new QueryClient()

function App() {
  const [selectedIdea, setSelectedIdea] = useState(null)
  const [isDetailOpen, setIsDetailOpen] = useState(false)
  const [isNewIdeaModalOpen, setIsNewIdeaModalOpen] = useState(false)

  // Setup keyboard shortcuts
  useKeyboardShortcuts({
    onNewIdeaOpen: () => {
      setIsNewIdeaModalOpen(true)
    },
    onEscapePress: () => {
      setIsDetailOpen(false)
      setIsNewIdeaModalOpen(false)
      setSelectedIdea(null)
    },
  })

  return (
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <div className="w-full min-h-screen bg-gray-950 text-white flex" role="application" aria-label="Idea Kanban Board">
          {/* Sidebar */}
          <nav aria-label="Idea list sidebar">
            <IdeaSidebar
              onIdeaClick={(idea) => {
                setSelectedIdea(idea)
                setIsDetailOpen(true)
              }}
              onNewIdeaClick={() => {
                setIsNewIdeaModalOpen(true)
              }}
            />
          </nav>

          {/* Main Content */}
          <main className="flex-1" role="main">
            <KanbanBoard
              onIdeaClick={(idea) => {
                setSelectedIdea(idea)
                setIsDetailOpen(true)
              }}
            />
          </main>

          {/* Detail View Modal */}
          <section aria-label="Idea details panel">
            <IdeaDetailView
              idea={selectedIdea}
              isOpen={isDetailOpen}
              onClose={() => {
                setIsDetailOpen(false)
                setSelectedIdea(null)
              }}
              onRelatedIdeaClick={(idea) => {
                setSelectedIdea(idea)
                setIsDetailOpen(true)
              }}
            />
          </section>

          {/* New Idea Form Modal */}
          <section aria-label="New idea form">
            <IdeaFormModal
              isOpen={isNewIdeaModalOpen}
              onClose={() => setIsNewIdeaModalOpen(false)}
            />
          </section>
        </div>
      </ToastProvider>
    </QueryClientProvider>
  )
}

export default App
