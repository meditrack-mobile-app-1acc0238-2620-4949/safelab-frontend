import assert from 'node:assert/strict'
import {domainOf,classifyMx} from '../src/boundedcontext/identityaccess/infrastructure/email-domain-service.js'
assert.equal(domainOf('user@GMAIL.COM'),'gmail.com')
assert.equal(domainOf('user@bad/a.com'),null)
assert.equal(domainOf('user@@gmail.com'),null)
assert.equal(classifyMx({Status:0,Answer:[{type:15,data:'10 mail.example.com.'}]}),'mailExchangeFound')
assert.equal(classifyMx({Status:0,Answer:[{type:15,data:'0 .'}]}),'nullMx')
assert.equal(classifyMx({Status:0}),'noMxFound')
assert.equal(classifyMx({Status:3}),'domainNotFound')
assert.equal(classifyMx({Status:2}),'unavailable')
console.log('PASS 8 email-domain assertions')
