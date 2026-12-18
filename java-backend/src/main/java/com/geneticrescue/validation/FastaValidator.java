package com.geneticrescue.validation;

import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

import java.util.regex.Pattern;

public class FastaValidator implements ConstraintValidator<ValidFasta, String> {

    private static final Pattern VALID_BASES = Pattern.compile("^[ATCGUNatcgun]+$");

    @Override
    public boolean isValid(String value, ConstraintValidatorContext context) {
        if (value == null || value.isBlank()) {
            return true;
        }

        String[] lines = value.replace("\r\n", "\n").split("\n");
        boolean hasBases = false;

        for (String rawLine : lines) {
            String line = rawLine.trim();
            if (line.isEmpty() || line.startsWith(">")) {
                continue;
            }
            if (!VALID_BASES.matcher(line).matches()) {
                return false;
            }
            hasBases = true;
        }

        return hasBases;
    }
}
