---
uid: how-to.enforce-your-architecture-rules
description: "Offer people and agents only the choices your architecture allows, and give agents your rules before they model. Ask your agent to add a Data Classification that every Domain attribute must carry, and an agent rule that keeps Restricted data out of queries."
---

# Enforce your architecture rules in the designer

Rules written in a wiki are easy to miss, for people and agents alike. Build them into the designer instead: offer only the choices your architecture allows, and give agents the rule before they model.

You state the rule, and your agent builds it into your module. This guide asks an agent to make every attribute in the Domain designer carry a **Data Classification**, and to give agents a rule about classified data, through the `Acme.Modules` module. Then it tries both in the `Acme.Api` application.

## What you'll build

- A **Data Classification** on every attribute in the Domain designer. It can only be **Public**, **Internal**, **Confidential** or **Restricted**, and it defaults to **Internal**.
- A rule agents read before they change the Domain designer: classify every attribute you add, and never return a **Restricted** attribute from a query.

## What the module uses

| Building block | What it does here |
|----------------|-------------------|
| [Stereotype definitions](xref:module-building.stereotypes.about-stereotype-definitions) | A **Data Classification** stereotype applied to every attribute, with a property that offers only the four values. |
| [Designer extensions](xref:module-building.designer-extensions.about-designer-extensions) | Carry the rule agents follow in the Domain designer. |

## Ask your agent to add the rule

In the AI Assistant, state the rule, the choices you allow and what agents must do:

```text
Acme classifies every piece of data it stores as Public, Internal, Confidential or Restricted, and nothing else. In Acme.Modules, make every attribute in the Domain designer carry a Data Classification that can only be one of those four values, defaulting to Internal. Also give agents a rule in the Domain designer: classify every attribute they add, and never return a Restricted attribute from a query.
```

![The AI Assistant with the Data Classification request typed in](images/ask-agent-for-data-classification.png)
_State the rule, the values you allow and what agents must do._

The agent adds a **Data Classification** stereotype to `Acme.Modules`. Its **Apply Mode** is **Always**, so every attribute in the Domain designer gets it, and its one property offers only the four values:

![The Module Builder with the Classification property selected, showing the four options and the Internal default](images/data-classification-stereotype.png)
_**Options** lists the only values allowed. **Default Value** is **Internal**._

It also extends the Domain designer with the rule, written for agents:

![The Module Builder with the Domain Data Classification settings selected, showing Extend Designers set to Domain and the agent rules](images/data-classification-agent-rule.png)
_**Extend Designers** names the Domain designer. **Rules** is what agents read before they change it._

## Try it in your application

Ask the agent to install the new version and make a change the rule applies to:

```text
Now try it in Acme.Api. Install the new Acme.Modules version, add a TaxNumber attribute to Customer, and add a GetCustomerById query to the Services designer that returns the customer's details. Run the Software Factory and build Acme.Api.
```

The agent installs the module, and every existing attribute in `Acme.Api` gets the **Data Classification**, set to **Internal**. The prompt doesn't say how to classify `TaxNumber`, so the agent follows the rule and picks **Restricted**, because it's a tax identifier:

![The Domain designer with TaxNumber selected on Customer, its Classification set to Restricted and the list showing only the four values](images/tax-number-classified-restricted.png)
_The **Classification** list offers only the four values, for developers and agents alike._

The rule also shapes the query. `GetCustomerById` returns a `CustomerDto` that leaves `TaxNumber` out:

![The Services designer with GetCustomerByIdQuery returning CustomerDto, whose fields don't include TaxNumber](images/customer-dto-without-tax-number.png)
_`CustomerDto` maps from `Customer`, without the **Restricted** `TaxNumber`._

## Check the result

- Every attribute in the Domain designer shows a **Data Classification**, and its list offers only the four values.
- `TaxNumber` is classified **Restricted**.
- `GetCustomerById` returns no **Restricted** attribute.
- `Acme.Api` builds.

To catch generated code that drifts from your design, see [](xref:key-concepts.deterministic-codegen).

## Related

- [](xref:module-building.stereotypes.about-stereotype-definitions) - add properties to elements.
- [](xref:module-building.designer-extensions.about-designer-extensions) - extend an existing designer.
