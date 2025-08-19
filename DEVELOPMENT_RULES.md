# Fantasy Football Assistant - Development Rules

## 🚨 **MANDATORY RULES - NEVER VIOLATE**

### **1. Package Management**
- ❌ **NEVER** manually edit package files (package.json, requirements.txt, etc.)
- ✅ **ALWAYS** use package managers: `npm install`, `pip install`, etc.
- ✅ **ALWAYS** let package managers handle version resolution and lock files

### **2. Database Operations**
- ❌ **NEVER** write raw SQL queries
- ✅ **ALWAYS** use SQLModel/SQLAlchemy ORM
- ✅ **ALWAYS** use database sessions properly with context managers
- ✅ **ALWAYS** validate IDs before database operations

### **3. Error Handling**
- ❌ **NEVER** let exceptions bubble up without handling
- ✅ **ALWAYS** use HTTPException for API errors
- ✅ **ALWAYS** provide meaningful error messages
- ✅ **ALWAYS** log errors with context and stack traces

### **4. Security**
- ❌ **NEVER** expose internal error details to users
- ❌ **NEVER** skip input validation
- ✅ **ALWAYS** validate all user inputs
- ✅ **ALWAYS** use rate limiting on public endpoints
- ✅ **ALWAYS** sanitize data before database operations

### **5. API Design**
- ❌ **NEVER** create endpoints without rate limiting
- ❌ **NEVER** return raw database objects
- ✅ **ALWAYS** use Pydantic response models
- ✅ **ALWAYS** include proper HTTP status codes
- ✅ **ALWAYS** document endpoints with docstrings

### **6. Frontend Components**
- ❌ **NEVER** use inline styles
- ❌ **NEVER** create components without TypeScript interfaces
- ✅ **ALWAYS** use Tailwind CSS classes
- ✅ **ALWAYS** define prop interfaces
- ✅ **ALWAYS** handle loading and error states

### **7. File Organization**
- ❌ **NEVER** put business logic in API routes
- ❌ **NEVER** mix UI components with business logic
- ✅ **ALWAYS** use service layer for business logic
- ✅ **ALWAYS** separate concerns by domain
- ✅ **ALWAYS** follow established directory structure

### **8. Code Quality**
- ❌ **NEVER** commit code without testing
- ❌ **NEVER** use `any` type in TypeScript
- ✅ **ALWAYS** write type-safe code
- ✅ **ALWAYS** test new functionality
- ✅ **ALWAYS** follow naming conventions

### **9. Performance**
- ❌ **NEVER** make uncached expensive operations
- ❌ **NEVER** fetch all records without pagination
- ✅ **ALWAYS** cache expensive operations
- ✅ **ALWAYS** implement pagination for large datasets
- ✅ **ALWAYS** invalidate cache on data updates

### **10. User Experience**
- ❌ **NEVER** show technical error messages to users
- ❌ **NEVER** leave users without feedback during operations
- ✅ **ALWAYS** show loading states
- ✅ **ALWAYS** provide user-friendly error messages
- ✅ **ALWAYS** ensure responsive design

## 🔧 **TECHNICAL ENFORCEMENT RULES**

### **Backend Rules**
```python
# ✅ CORRECT: Use service layer
@router.get("/players/{league_id}")
def get_players(league_id: int):
    validate_league_id(league_id)
    return player_service.get_players(league_id)

# ❌ WRONG: Business logic in route
@router.get("/players/{league_id}")
def get_players(league_id: int):
    with Session(engine) as session:
        # Direct database access in route
```

### **Frontend Rules**
```typescript
// ✅ CORRECT: Proper component structure
interface PlayerCardProps {
  player: Player;
  onClick?: (player: Player) => void;
}

const PlayerCard: React.FC<PlayerCardProps> = ({ player, onClick }) => {
  // Component implementation
};

// ❌ WRONG: No interface, any types
const PlayerCard = ({ player, onClick }: any) => {
  // Component implementation
};
```

### **Error Handling Rules**
```python
# ✅ CORRECT: Proper error handling
try:
    result = expensive_operation()
    return result
except SpecificException as e:
    logger.error(f"Operation failed: {e}")
    raise HTTPException(status_code=400, detail="Operation failed")

# ❌ WRONG: Bare except
try:
    result = expensive_operation()
    return result
except:
    return None
```

## 📋 **CHECKLIST BEFORE COMMITTING**

### **Backend Checklist**
- [ ] All endpoints have rate limiting
- [ ] All inputs are validated
- [ ] All database operations use ORM
- [ ] All errors are properly handled
- [ ] All expensive operations are cached
- [ ] All endpoints have proper documentation
- [ ] All services follow separation of concerns

### **Frontend Checklist**
- [ ] All components have TypeScript interfaces
- [ ] All components handle loading states
- [ ] All components handle error states
- [ ] All styling uses Tailwind CSS
- [ ] All components are responsive
- [ ] All user interactions provide feedback
- [ ] All forms have proper validation

### **General Checklist**
- [ ] Code follows naming conventions
- [ ] No hardcoded values (use environment variables)
- [ ] All new functionality is tested
- [ ] Documentation is updated
- [ ] No console.log or print statements in production code
- [ ] All imports are organized and necessary

## ⚠️ **VIOLATION CONSEQUENCES**

### **Severity Levels**
1. **CRITICAL**: Security vulnerabilities, data corruption risks
2. **HIGH**: Performance issues, user experience problems
3. **MEDIUM**: Code quality issues, maintainability problems
4. **LOW**: Style guide violations, minor inconsistencies

### **Response Actions**
- **CRITICAL**: Immediate fix required, code review mandatory
- **HIGH**: Fix within same session, additional testing required
- **MEDIUM**: Fix before next major feature, refactoring may be needed
- **LOW**: Fix when convenient, note for future improvement

## 🎯 **ENFORCEMENT PRIORITIES**

### **Phase 1 (Current MVP)**
1. Security and input validation
2. Error handling and user feedback
3. Performance and caching
4. Code organization and separation of concerns

### **Phase 2 (Post-MVP)**
1. Advanced testing coverage
2. Code documentation and comments
3. Performance optimization
4. Advanced error recovery

### **Phase 3 (Production)**
1. Security hardening
2. Monitoring and alerting
3. Advanced caching strategies
4. Code quality automation

## 📖 **RULE REFERENCES**

### **Quick Reference**
- **API Design**: Follow REST principles, use proper HTTP methods
- **Database**: Always use ORM, never raw SQL
- **Frontend**: TypeScript interfaces, Tailwind CSS, proper state management
- **Security**: Input validation, rate limiting, error sanitization
- **Performance**: Caching, pagination, optimization
- **Testing**: Test new features, handle edge cases
- **Documentation**: Clear docstrings, updated README files

### **Emergency Exceptions**
- Rules may be temporarily violated for critical hotfixes
- All exceptions must be documented and addressed in next iteration
- Security rules have NO exceptions under any circumstances
- Performance rules may be relaxed for MVP features only

These rules are designed to maintain code quality, security, and user experience while enabling rapid development of the Fantasy Football Assistant MVP.
