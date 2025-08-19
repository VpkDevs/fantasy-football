import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Input from '../Input'

describe('Input', () => {
  it('renders with default props', () => {
    render(<Input placeholder="Enter text" />)
    
    const input = screen.getByPlaceholderText('Enter text')
    expect(input).toBeInTheDocument()
    expect(input).toHaveClass('border-gray-300')
  })

  it('renders with label', () => {
    render(<Input label="Email Address" placeholder="email" />)
    
    expect(screen.getByText('Email Address')).toBeInTheDocument()
    expect(screen.getByLabelText('Email Address')).toBeInTheDocument()
  })

  it('shows error state', () => {
    render(<Input label="Email" error="Invalid email" />)
    
    const input = screen.getByLabelText('Email')
    expect(input).toHaveClass('border-red-300')
    expect(screen.getByText('Invalid email')).toBeInTheDocument()
  })

  it('shows helper text', () => {
    render(<Input label="Password" helperText="Must be 8+ characters" />)
    
    expect(screen.getByText('Must be 8+ characters')).toBeInTheDocument()
  })

  it('handles value changes', async () => {
    const user = userEvent.setup()
    const handleChange = jest.fn()
    
    render(<Input onChange={handleChange} />)
    
    const input = screen.getByRole('textbox')
    await user.type(input, 'test value')
    
    expect(handleChange).toHaveBeenCalledTimes(10) // 'test value' = 10 characters
  })

  it('can be disabled', () => {
    render(<Input disabled placeholder="Disabled input" />)
    
    const input = screen.getByPlaceholderText('Disabled input')
    expect(input).toBeDisabled()
    expect(input).toHaveClass('opacity-50', 'cursor-not-allowed')
  })

  it('supports different input types', () => {
    const { rerender } = render(<Input type="email" />)
    expect(screen.getByRole('textbox')).toHaveAttribute('type', 'email')

    rerender(<Input type="password" />)
    expect(screen.getByDisplayValue('')).toHaveAttribute('type', 'password')

    rerender(<Input type="number" />)
    expect(screen.getByRole('spinbutton')).toHaveAttribute('type', 'number')
  })

  it('forwards ref correctly', () => {
    const ref = React.createRef<HTMLInputElement>()
    render(<Input ref={ref} />)
    
    expect(ref.current).toBeInstanceOf(HTMLInputElement)
  })

  it('applies custom className', () => {
    render(<Input className="custom-class" />)
    
    expect(screen.getByRole('textbox')).toHaveClass('custom-class')
  })

  it('shows required indicator', () => {
    render(<Input label="Required Field" required />)
    
    expect(screen.getByText('*')).toBeInTheDocument()
    expect(screen.getByRole('textbox')).toHaveAttribute('required')
  })

  it('handles focus and blur events', async () => {
    const user = userEvent.setup()
    const handleFocus = jest.fn()
    const handleBlur = jest.fn()
    
    render(<Input onFocus={handleFocus} onBlur={handleBlur} />)
    
    const input = screen.getByRole('textbox')
    
    await user.click(input)
    expect(handleFocus).toHaveBeenCalledTimes(1)
    
    await user.tab()
    expect(handleBlur).toHaveBeenCalledTimes(1)
  })

  it('supports controlled input', () => {
    const { rerender } = render(<Input value="initial" onChange={() => {}} />)
    
    expect(screen.getByDisplayValue('initial')).toBeInTheDocument()
    
    rerender(<Input value="updated" onChange={() => {}} />)
    expect(screen.getByDisplayValue('updated')).toBeInTheDocument()
  })

  it('supports uncontrolled input', async () => {
    const user = userEvent.setup()
    render(<Input defaultValue="default" />)
    
    const input = screen.getByDisplayValue('default')
    await user.clear(input)
    await user.type(input, 'new value')
    
    expect(input).toHaveValue('new value')
  })

  it('handles min and max attributes for number inputs', () => {
    render(<Input type="number" min={0} max={100} />)
    
    const input = screen.getByRole('spinbutton')
    expect(input).toHaveAttribute('min', '0')
    expect(input).toHaveAttribute('max', '100')
  })

  it('handles step attribute for number inputs', () => {
    render(<Input type="number" step={0.1} />)
    
    expect(screen.getByRole('spinbutton')).toHaveAttribute('step', '0.1')
  })

  it('handles maxLength attribute', () => {
    render(<Input maxLength={10} />)
    
    expect(screen.getByRole('textbox')).toHaveAttribute('maxLength', '10')
  })

  it('handles pattern attribute', () => {
    render(<Input pattern="[0-9]*" />)
    
    expect(screen.getByRole('textbox')).toHaveAttribute('pattern', '[0-9]*')
  })

  it('shows error state with proper ARIA attributes', () => {
    render(<Input label="Email" error="Invalid email" id="email-input" />)
    
    const input = screen.getByLabelText('Email')
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveAttribute('aria-describedby', 'email-input-error')
  })

  it('shows helper text with proper ARIA attributes', () => {
    render(<Input label="Password" helperText="8+ characters" id="password-input" />)
    
    const input = screen.getByLabelText('Password')
    expect(input).toHaveAttribute('aria-describedby', 'password-input-helper')
  })

  it('combines error and helper text ARIA attributes', () => {
    render(
      <Input 
        label="Email" 
        helperText="Enter your email" 
        error="Invalid format" 
        id="email-input" 
      />
    )
    
    const input = screen.getByLabelText('Email')
    expect(input).toHaveAttribute('aria-describedby', 'email-input-helper email-input-error')
  })
})
