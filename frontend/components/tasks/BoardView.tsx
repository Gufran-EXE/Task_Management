'use client'

import { useState } from 'react'
import { Plus } from 'lucide-react'
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd'
import { Task, Status } from '@/types'
import { useTaskContext } from '@/context/TaskContext'
import TaskCard from './TaskCard'
import TaskModal from './TaskModal'
import StatusBadge from '@/components/ui/StatusBadge'

interface BoardViewProps {
  tasks: Task[]
}

const COLUMNS: { status: Status; label: string }[] = [
  { status: 'backlog',   label: 'Backlog' },
  { status: 'todo',      label: 'To Do' },
  { status: 'doing',     label: 'Doing' },
  { status: 'completed', label: 'Completed' },
  { status: 'on-hold',   label: 'On Hold' },
]

const COLUMN_COLORS: Record<Status, string> = {
  backlog:   'border-t-gray-400',
  todo:      'border-t-blue-400',
  doing:     'border-t-violet-500',
  completed: 'border-t-green-500',
  'on-hold': 'border-t-amber-500',
}

export default function BoardView({ tasks }: BoardViewProps) {
  const { updateTask } = useTaskContext()
  const [addingToStatus, setAddingToStatus] = useState<Status | null>(null)

  const onDragEnd = (result: DropResult) => {
    const { destination, source, draggableId } = result
    if (!destination) return
    if (destination.droppableId === source.droppableId && destination.index === source.index) return

    const newStatus = destination.droppableId as Status
    updateTask(draggableId, { status: newStatus })
  }

  return (
    <>
      {addingToStatus && (
        <TaskModal
          onClose={() => setAddingToStatus(null)}
          initialStatus={addingToStatus}
        />
      )}

      <DragDropContext onDragEnd={onDragEnd}>
        <div className="flex gap-4 overflow-x-auto pb-4 pt-1 px-1">
          {COLUMNS.map(({ status, label }) => {
            const colTasks = tasks.filter(t => t.status === status)
            return (
              <div
                key={status}
                className={`flex-shrink-0 w-72 flex flex-col rounded-xl border-t-4 bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 ${COLUMN_COLORS[status]}`}
              >
                {/* Column header */}
                <div className="flex items-center justify-between px-3 py-3">
                  <div className="flex items-center gap-2">
                    <StatusBadge status={status} showDot />
                    <span className="text-xs font-semibold text-gray-700 dark:text-gray-300">{label}</span>
                    <span className="text-xs text-gray-400 dark:text-gray-500 bg-gray-200 dark:bg-gray-700 rounded-full w-5 h-5 flex items-center justify-center font-medium">
                      {colTasks.length}
                    </span>
                  </div>
                  <button
                    onClick={() => setAddingToStatus(status)}
                    className="p-0.5 rounded hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
                  >
                    <Plus size={14} />
                  </button>
                </div>

                {/* Droppable card area */}
                <Droppable droppableId={status}>
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      className={`flex-1 px-2 pb-2 space-y-2 overflow-y-auto min-h-[120px] transition-colors rounded-lg ${
                        snapshot.isDraggingOver
                          ? 'bg-accent/5 dark:bg-accent/10'
                          : ''
                      }`}
                    >
                      {colTasks.map((task, index) => (
                        <Draggable key={task.id} draggableId={task.id} index={index}>
                          {(provided, snapshot) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              className={`transition-shadow ${snapshot.isDragging ? 'shadow-xl rotate-1' : ''}`}
                            >
                              <TaskCard task={task} />
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                      {colTasks.length === 0 && !snapshot.isDraggingOver && (
                        <div className="h-20 rounded-lg border-2 border-dashed border-gray-200 dark:border-gray-700 flex items-center justify-center">
                          <span className="text-xs text-gray-400">Drop tasks here</span>
                        </div>
                      )}
                    </div>
                  )}
                </Droppable>

                {/* Add task button */}
                <button
                  onClick={() => setAddingToStatus(status)}
                  className="flex items-center gap-1.5 w-full px-3 py-2.5 text-xs text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors rounded-b-xl border-t border-gray-200 dark:border-gray-800"
                >
                  <Plus size={12} />
                  Add Task
                </button>
              </div>
            )
          })}
        </div>
      </DragDropContext>
    </>
  )
}
