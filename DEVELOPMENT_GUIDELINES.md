# Fantasy Football Assistant - Development Guidelines

## 🎯 **DEVELOPMENT PHILOSOPHY**

### **Core Principles**
- **User-First**: Every decision should improve user experience
- **Incremental**: Build working features incrementally
- **Quality**: Maintain high code quality while moving fast
- **Maintainable**: Write code that future developers can understand
- **Testable**: Ensure all features can be tested and validated

### **MVP Mindset**
- Focus on core value delivery over perfect implementation
- Build features that users actually need and use
- Iterate based on real user feedback
- Maintain technical debt awareness for future cleanup

## 🏗️ **ARCHITECTURE GUIDELINES**

### **Backend Architecture**
```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   API Routes    │───▶│   Services      │───▶│   Database      │
│  (FastAPI)      │    │ (Business Logic)│    │  (SQLModel)     │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         ▼                       ▼                       ▼
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Middleware    │    │     Cache       │    │  External APIs  │
│ (Logging/Auth)  │    │  (TTL-based)    │    │    (ESPN)       │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

### **Frontend Architecture**
```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│     Pages       │───▶│   Components    │───▶│   UI Library    │
│  (Next.js App)  │    │  (Feature-based)│    │  (Reusable)     │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         ▼                       ▼                       ▼
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   API Client    │    │     State       │    │    Styling      │
│  (Centralized)  │    │  (React Hooks)  │    │  (Tailwind)     │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## 📁 **FILE ORGANIZATION BEST PRACTICES**

### **Backend Structure**
```
services/api/
├── main.py              # App configuration and startup
├── database.py          # Database connection and session management
├── models.py            # SQLModel database models
├── schemas.py           # Pydantic request/response schemas
├── middleware.py        # Custom middleware (logging, auth, etc.)
├── cache.py            # Caching logic and utilities
├── services.py         # Business logic services
├── [external]_client.py # External API clients (espn_client.py)
└── routers/            # API endpoints organized by domain
    ├── league.py       # League-related endpoints
    ├── players.py      # Player-related endpoints
    ├── draft.py        # Draft-related endpoints
    └── ...
```

### **Frontend Structure**
```
web/src/
├── app/                # Next.js App Router
│   ├── layout.tsx      # Root layout
│   ├── page.tsx        # Home page
│   └── [feature]/      # Feature-specific pages
├── components/         # React components
│   ├── ui/            # Reusable UI components
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   └── index.ts   # Barrel exports
│   ├── LeagueConnection.tsx
│   ├── Dashboard.tsx
│   └── ...
├── lib/               # Utilities and helpers
│   ├── api.ts         # API client
│   ├── utils.ts       # General utilities
│   └── ...
└── types/             # TypeScript type definitions
```

## 🎨 **CODING STYLE GUIDELINES**

### **TypeScript/React Best Practices**
```typescript
// ✅ GOOD: Explicit interfaces and proper typing
interface PlayerCardProps {
  player: Player;
  onClick?: (player: Player) => void;
  className?: string;
  showActions?: boolean;
}

const PlayerCard: React.FC<PlayerCardProps> = ({ 
  player, 
  onClick, 
  className,
  showActions = false 
}) => {
  // Component implementation with proper error handling
  const handleClick = useCallback(() => {
    try {
      onClick?.(player);
    } catch (error) {
      console.error('Error handling player click:', error);
    }
  }, [onClick, player]);

  return (
    <div className={cn('player-card', className)} onClick={handleClick}>
      {/* Component JSX */}
    </div>
  );
};
```

### **Python/FastAPI Best Practices**
```python
# ✅ GOOD: Proper service layer with error handling
class PlayerService:
    def __init__(self):
        self.espn_client = ESPNClient()
    
    def get_available_players(
        self, 
        league_id: int, 
        position: Optional[Position] = None
    ) -> List[Player]:
        """Get available players for a league with optional position filter."""
        # Input validation
        if league_id <= 0:
            raise HTTPException(
                status_code=400, 
                detail="League ID must be positive"
            )
        
        # Cache check
        cache_key = f"players:{league_id}:{position or 'all'}"
        cached_result = cache_manager.get(cache_key)
        if cached_result:
            return cached_result
        
        # Database operation with proper error handling
        try:
            with Session(engine) as session:
                query = select(Player).where(
                    Player.league_id == league_id,
                    Player.is_available == True
                )
                
                if position:
                    query = query.where(Player.position == position)
                
                players = session.exec(query.order_by(Player.adp)).all()
                
                # Cache result
                cache_manager.set(cache_key, players, ttl=300)
                
                return players
                
        except Exception as e:
            logger.error(f"Error fetching players for league {league_id}: {e}")
            raise HTTPException(
                status_code=500,
                detail="Failed to fetch players"
            )
```

## 🔧 **DEVELOPMENT WORKFLOW**

### **Feature Development Process**
1. **Planning**: Define requirements and acceptance criteria
2. **Backend First**: Implement API endpoints and business logic
3. **Frontend Integration**: Build UI components and integrate with API
4. **Testing**: Write and run tests for new functionality
5. **Documentation**: Update documentation and examples
6. **Review**: Self-review code against guidelines and rules

### **Code Review Checklist**
```markdown
## Backend Review
- [ ] Proper error handling and logging
- [ ] Input validation and sanitization
- [ ] Rate limiting on public endpoints
- [ ] Caching for expensive operations
- [ ] Proper use of service layer
- [ ] Database operations use ORM
- [ ] API documentation is clear

## Frontend Review
- [ ] TypeScript interfaces defined
- [ ] Loading and error states handled
- [ ] Responsive design implemented
- [ ] Accessibility considerations
- [ ] Proper state management
- [ ] User feedback provided
- [ ] Performance optimized

## General Review
- [ ] Follows naming conventions
- [ ] No hardcoded values
- [ ] Tests written and passing
- [ ] Documentation updated
- [ ] Security considerations addressed
```

### **Testing Strategy**
```python
# Backend Testing Example
def test_get_available_players():
    """Test getting available players with proper validation."""
    # Test valid input
    players = player_service.get_available_players(league_id=1)
    assert isinstance(players, list)
    
    # Test invalid input
    with pytest.raises(HTTPException) as exc_info:
        player_service.get_available_players(league_id=-1)
    assert exc_info.value.status_code == 400
    
    # Test caching
    # First call should hit database
    start_time = time.time()
    players1 = player_service.get_available_players(league_id=1)
    first_call_time = time.time() - start_time
    
    # Second call should hit cache (faster)
    start_time = time.time()
    players2 = player_service.get_available_players(league_id=1)
    second_call_time = time.time() - start_time
    
    assert players1 == players2
    assert second_call_time < first_call_time
```

## 📚 **DOCUMENTATION STANDARDS**

### **Code Documentation**
```python
def calculate_vorp(
    players: List[Player], 
    roster_settings: Dict[str, int], 
    teams: int = 12
) -> List[VORPResult]:
    """
    Calculate Value Over Replacement Player for all players.
    
    Args:
        players: List of players to calculate VORP for
        roster_settings: Dictionary mapping positions to roster slots
        teams: Number of teams in the league (default: 12)
    
    Returns:
        List of VORP results sorted by value (descending)
    
    Raises:
        ValueError: If roster_settings is empty or teams < 1
        
    Example:
        >>> players = get_players()
        >>> roster = {"QB": 1, "RB": 2, "WR": 2, "TE": 1}
        >>> vorp_results = calculate_vorp(players, roster, teams=10)
        >>> print(f"Top player VORP: {vorp_results[0].value}")
    """
```

### **API Documentation**
```python
@router.get("/league/{league_id}/players", response_model=List[PlayerResponse])
@limiter.limit("50/minute")
def get_league_players(
    request: Request,
    league_id: int,
    position: Optional[Position] = Query(None, description="Filter by position"),
    available_only: bool = Query(False, description="Show only available players"),
    limit: int = Query(100, description="Maximum number of players to return"),
    offset: int = Query(0, description="Number of players to skip")
):
    """
    Get players for a specific league.
    
    This endpoint returns a list of players associated with the specified league.
    Results can be filtered by position and availability status.
    
    - **league_id**: The unique identifier for the league
    - **position**: Optional position filter (QB, RB, WR, TE, K, DST)
    - **available_only**: If true, only returns players not on any team
    - **limit**: Maximum number of results (1-100)
    - **offset**: Number of results to skip for pagination
    
    Returns a list of player objects with detailed information including
    projections, ADP, ownership percentage, and availability status.
    """
```

## 🚀 **PERFORMANCE GUIDELINES**

### **Backend Performance**
- **Caching**: Cache expensive operations with appropriate TTL
- **Database**: Use proper indexing and avoid N+1 queries
- **Pagination**: Always paginate large result sets
- **Rate Limiting**: Protect against abuse while allowing normal usage
- **Async Operations**: Use async/await for I/O operations when beneficial

### **Frontend Performance**
- **Code Splitting**: Use dynamic imports for large components
- **Image Optimization**: Use Next.js Image component
- **Bundle Size**: Monitor and optimize bundle size
- **Loading States**: Provide immediate feedback to users
- **Caching**: Cache API responses when appropriate

## 🔒 **SECURITY GUIDELINES**

### **Input Validation**
```python
# ✅ GOOD: Comprehensive validation
def validate_league_connection_request(request: LeagueCreateRequest):
    """Validate league connection request data."""
    if not request.external_id or not request.external_id.strip():
        raise HTTPException(400, "League ID is required")
    
    if not request.user_email or "@" not in request.user_email:
        raise HTTPException(400, "Valid email is required")
    
    if not request.user_name or len(request.user_name.strip()) < 2:
        raise HTTPException(400, "Name must be at least 2 characters")
    
    if request.season < 2020 or request.season > 2030:
        raise HTTPException(400, "Season must be between 2020 and 2030")
```

### **Error Handling**
```python
# ✅ GOOD: Secure error handling
try:
    result = external_api_call()
    return result
except ExternalAPIError as e:
    logger.error(f"External API error: {e}")
    # Don't expose internal details
    raise HTTPException(
        status_code=503,
        detail="External service temporarily unavailable"
    )
except Exception as e:
    logger.error(f"Unexpected error: {e}", exc_info=True)
    # Generic error message
    raise HTTPException(
        status_code=500,
        detail="An unexpected error occurred"
    )
```

## 🎨 **UI/UX GUIDELINES**

### **Component Design Principles**
- **Consistency**: Use design system components consistently
- **Accessibility**: Ensure keyboard navigation and screen reader support
- **Responsiveness**: Design mobile-first, enhance for larger screens
- **Feedback**: Provide immediate feedback for all user actions
- **Error Handling**: Show helpful error messages and recovery options

### **User Experience Patterns**
```typescript
// ✅ GOOD: Comprehensive user feedback
const LeagueConnection: React.FC<Props> = ({ onLeagueConnected }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (data: FormData) => {
    setLoading(true);
    setError('');
    
    try {
      const league = await api.connectLeague(data);
      setSuccess(true);
      onLeagueConnected(league);
    } catch (err) {
      setError(err.message || 'Failed to connect league');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* Form fields */}
      
      {error && (
        <Alert variant="error" onClose={() => setError('')}>
          {error}
        </Alert>
      )}
      
      {success && (
        <Alert variant="success">
          League connected successfully!
        </Alert>
      )}
      
      <Button type="submit" loading={loading} disabled={loading}>
        {loading ? 'Connecting...' : 'Connect League'}
      </Button>
    </form>
  );
};
```

These guidelines provide a framework for consistent, high-quality development while maintaining the flexibility needed for rapid MVP iteration.
