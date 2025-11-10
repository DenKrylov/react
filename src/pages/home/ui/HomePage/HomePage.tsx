import {
  ActionStateWithReducer,
  DelayedButton,
  FormWithAsyncSave,
  TodoListOptimistic,
} from '@/features/react19Examples'
import { FeatureSection } from '@/shared/ui/FeatureSection'

export const HomePage = () => (
  <main>
    <h1>React 19: практические примеры</h1>

    <FeatureSection
      title="1. DelayedButton"
      description="Отложенное действие с одним стабильным обработчиком."
    >
      <DelayedButton />
    </FeatureSection>

    <FeatureSection
      title="2. FormWithAsyncSave"
      description="Через useActionState форма сама управляет статусом и сбросом."
    >
      <FormWithAsyncSave />
    </FeatureSection>

    <FeatureSection
      title="3. TodoListOptimistic"
      description="Оптимистичное добавление задач на useOptimistic."
    >
      <TodoListOptimistic />
    </FeatureSection>

    <FeatureSection
      title="4. ActionStateWithReducer"
      description="Редюсер внутри useActionState ведёт всю форму."
    >
      <ActionStateWithReducer />
    </FeatureSection>
  </main>
)
