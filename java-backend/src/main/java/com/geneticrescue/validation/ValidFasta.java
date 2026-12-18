package com.geneticrescue.validation;

import jakarta.validation.Constraint;
import jakarta.validation.Payload;

import java.lang.annotation.Documented;
import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

@Documented
@Constraint(validatedBy = FastaValidator.class)
@Target({ElementType.FIELD, ElementType.RECORD_COMPONENT, ElementType.PARAMETER})
@Retention(RetentionPolicy.RUNTIME)
public @interface ValidFasta {
    String message() default "Invalid FASTA or nucleotide sequence (allowed bases: A, T, C, G, U, N)";

    Class<?>[] groups() default {};

    Class<? extends Payload>[] payload() default {};
}
